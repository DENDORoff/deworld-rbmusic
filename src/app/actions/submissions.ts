"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertCsrf, requireAdmin, requireUser } from "@/lib/auth";
import { dbOne, dbQuery } from "@/lib/db";
import { lookupRobloxAsset, mapLimit } from "@/lib/roblox";
import { GENRES } from "@/lib/track-shared";
import { FREE_DAILY_LIMIT, PRO_DAILY_LIMIT, PRO_BULK_MAX, parseRobloxIds } from "@/lib/submission-shared";

export type SubmitState = {
  ok: boolean;
  message: string;
  accepted?: number;
  skipped?: number;
  problems?: string[];
};

const LOOKUP_CONCURRENCY = 8;
const genreValues = GENRES.filter((g) => g !== "all") as string[];

export async function submitTrackIdsAction(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const user = await requireUser();
  try {
    const csrf = String(formData.get("csrf") || "");
    await assertCsrf(csrf);

    const rawIds = `${formData.get("singleId") || ""}\n${formData.get("bulkIds") || ""}`;
    const ids = parseRobloxIds(rawIds);
    if (ids.length === 0) return { ok: false, message: "Введите хотя бы один Roblox ID (только цифры)." };

    const planRow = await dbOne<{ plan: string }>(`SELECT plan FROM users WHERE id = $1`, [user.id]);
    const isPro = planRow?.plan === "pro" || user.role === "admin";
    const dailyLimit = isPro ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT;

    if (!isPro && ids.length > 1) {
      return {
        ok: false,
        message: `На бесплатном плане можно отправлять по одному ID за раз (до ${FREE_DAILY_LIMIT} в сутки). Массовая загрузка доступна в Pro.`,
      };
    }
    if (isPro && ids.length > PRO_BULK_MAX) {
      return { ok: false, message: `За один раз можно загрузить не больше ${PRO_BULK_MAX} ID.` };
    }

    const usedRow = await dbOne<{ used: number }>(
      `SELECT COUNT(*)::int AS used FROM track_submissions
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '1 day'`,
      [user.id],
    );
    const used = usedRow?.used ?? 0;
    const remaining = Math.max(0, dailyLimit - used);
    if (remaining === 0) {
      return { ok: false, message: "Суточный лимит отправок исчерпан. Попробуйте позже." };
    }
    const toProcess = ids.slice(0, remaining);
    const overQuota = ids.length - toProcess.length;

    const genreRaw = String(formData.get("genre") || "other").toLowerCase();
    const genre = genreValues.includes(genreRaw) ? genreRaw : "other";

    const results = await mapLimit(toProcess, LOOKUP_CONCURRENCY, async (id) => {
      const res = await lookupRobloxAsset(id);
      if (!res.ok) return { id, ok: false as const, reason: res.message };
      if (!res.isAudio) return { id, ok: false as const, reason: `ID ${id}: это не аудио-ассет.` };
      const existingTrack = await dbOne<{ id: string }>(`SELECT id FROM tracks WHERE roblox_id = $1 LIMIT 1`, [id]);
      if (existingTrack) return { id, ok: false as const, reason: `ID ${id} уже есть в каталоге.` };

      const inserted = await dbOne<{ id: string }>(
        `INSERT INTO track_submissions (user_id, roblox_id, title, creator, genre, duration_seconds)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id, roblox_id) DO UPDATE SET
           title = EXCLUDED.title,
           creator = EXCLUDED.creator,
           genre = EXCLUDED.genre,
           duration_seconds = EXCLUDED.duration_seconds,
           status = 'pending',
           review_note = '',
           updated_at = NOW()
         WHERE track_submissions.status = 'rejected'
         RETURNING id`,
        [user.id, id, res.asset.name, res.asset.creator, genre, res.asset.durationSeconds],
      );
      if (!inserted) return { id, ok: false as const, reason: `ID ${id} уже отправлен ранее.` };
      return { id, ok: true as const };
    });

    const accepted = results.filter((r) => r.ok).length;
    const problems = results.filter((r) => !r.ok).map((r) => (r as { reason: string }).reason);
    if (overQuota > 0) problems.push(`Пропущено из-за суточного лимита: ${overQuota}.`);

    revalidatePath("/submit");
    revalidatePath("/admin");

    return {
      ok: accepted > 0,
      message:
        accepted > 0
          ? `Принято ${accepted} из ${ids.length}. Они появятся в каталоге после проверки модератором.`
          : "Ни один ID не принят. Проверьте список ниже.",
      accepted,
      skipped: ids.length - accepted,
      problems: problems.slice(0, 12),
    };
  } catch {
    return { ok: false, message: "Не удалось отправить ID. Войдите в аккаунт и попробуйте ещё раз." };
  }
}

const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  decision: z.enum(["approve", "reject"]),
  csrf: z.string().min(10),
});

export async function reviewSubmissionAction(formData: FormData): Promise<void> {
  const parsed = reviewSchema.safeParse({
    submissionId: String(formData.get("submissionId") || ""),
    decision: String(formData.get("decision") || ""),
    csrf: String(formData.get("csrf") || ""),
  });
  if (!parsed.success) return;
  await assertCsrf(parsed.data.csrf);
  const admin = await requireAdmin();

  const sub = await dbOne<{
    id: string;
    user_id: string;
    roblox_id: string;
    title: string;
    creator: string;
    genre: string;
    duration_seconds: number | null;
    status: string;
  }>(
    `SELECT id, user_id, roblox_id, title, creator, genre, duration_seconds, status
     FROM track_submissions WHERE id = $1`,
    [parsed.data.submissionId],
  );
  if (!sub || sub.status !== "pending") return;

  if (parsed.data.decision === "approve") {
    const track = await dbOne<{ id: string }>(
      `INSERT INTO tracks (roblox_id, title, artist, genre, duration_seconds, description, created_by, is_published)
       VALUES ($1, $2, $3, $4, $5, '', $6, TRUE)
       ON CONFLICT (roblox_id) DO UPDATE SET
         title = EXCLUDED.title,
         artist = EXCLUDED.artist,
         genre = EXCLUDED.genre,
         duration_seconds = EXCLUDED.duration_seconds,
         updated_at = NOW()
       RETURNING id`,
      [sub.roblox_id, sub.title, sub.creator, sub.genre, sub.duration_seconds, admin.id],
    );
    await dbQuery(
      `UPDATE track_submissions SET status = 'approved', track_id = $2, review_note = '' WHERE id = $1`,
      [sub.id, track?.id ?? null],
    );
  } else {
    await dbQuery(`UPDATE track_submissions SET status = 'rejected' WHERE id = $1`, [sub.id]);
  }

  revalidatePath("/admin");
  revalidatePath("/submit");
  revalidatePath("/");
}

const planSchema = z.object({
  email: z.string().email().max(254),
  plan: z.enum(["free", "pro"]),
  csrf: z.string().min(10),
});

export type PlanState = { ok: boolean; message: string };

export async function setUserPlanAction(_prev: PlanState, formData: FormData): Promise<PlanState> {
  await requireAdmin();
  try {
    const parsed = planSchema.safeParse({
      email: String(formData.get("email") || "").trim(),
      plan: String(formData.get("plan") || ""),
      csrf: String(formData.get("csrf") || ""),
    });
    if (!parsed.success) return { ok: false, message: "Проверьте email и план." };
    await assertCsrf(parsed.data.csrf);

    const res = await dbQuery(
      `UPDATE users SET plan = $2, updated_at = NOW() WHERE email_normalized = $1`,
      [parsed.data.email.toLowerCase(), parsed.data.plan],
    );
    if (!res.rowCount) return { ok: false, message: "Пользователь с таким email не найден." };
    revalidatePath("/admin");
    return { ok: true, message: `План обновлён: ${parsed.data.plan}.` };
  } catch {
    return { ok: false, message: "Не удалось обновить план." };
  }
}
