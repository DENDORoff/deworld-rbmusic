"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { dbQuery } from "@/lib/db";
import { assertCsrf, getCurrentUser, requireAdmin } from "@/lib/auth";

const toggleSchema = z.object({
  trackId: z.string().uuid(),
  csrf: z.string().min(10),
  back: z.string().optional(),
});

function safeBackPath(value: string | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export async function toggleLikeAction(formData: FormData): Promise<void> {
  const parsed = toggleSchema.safeParse({
    trackId: String(formData.get("trackId") || ""),
    csrf: String(formData.get("csrf") || ""),
    back: String(formData.get("back") || "/"),
  });
  if (!parsed.success) redirect("/");

  await assertCsrf(parsed.data.csrf);
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(safeBackPath(parsed.data.back))}`);

  const { trackId } = parsed.data;
  const existing = await dbQuery<{ track_id: string }>(
    `SELECT track_id FROM track_likes WHERE user_id = $1 AND track_id = $2 LIMIT 1`,
    [user.id, trackId],
  );
  if (existing.rowCount && existing.rowCount > 0) {
    await dbQuery(`DELETE FROM track_likes WHERE user_id = $1 AND track_id = $2`, [user.id, trackId]);
  } else {
    await dbQuery(
      `INSERT INTO track_likes (user_id, track_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [user.id, trackId],
    );
  }
  revalidatePath("/");
  revalidatePath("/favorites");
  revalidatePath(`/track/${trackId}`);
}

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
  const parsed = toggleSchema.safeParse({
    trackId: String(formData.get("trackId") || ""),
    csrf: String(formData.get("csrf") || ""),
    back: String(formData.get("back") || "/"),
  });
  if (!parsed.success) redirect("/");

  await assertCsrf(parsed.data.csrf);
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(safeBackPath(parsed.data.back))}`);

  const { trackId } = parsed.data;
  const existing = await dbQuery<{ track_id: string }>(
    `SELECT track_id FROM track_favorites WHERE user_id = $1 AND track_id = $2 LIMIT 1`,
    [user.id, trackId],
  );
  if (existing.rowCount && existing.rowCount > 0) {
    await dbQuery(`DELETE FROM track_favorites WHERE user_id = $1 AND track_id = $2`, [user.id, trackId]);
  } else {
    await dbQuery(
      `INSERT INTO track_favorites (user_id, track_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [user.id, trackId],
    );
  }
  revalidatePath("/");
  revalidatePath("/favorites");
  revalidatePath(`/track/${trackId}`);
}

export type RobloxLookupState = {
  ok: boolean;
  message: string;
  data?: {
    name: string;
    creator: string;
    description: string;
    durationSeconds: number | null;
    assetTypeId: number;
  };
};

/**
 * Pulls public asset metadata from Roblox by numeric asset ID.
 * Uses only public endpoints; the audio catalog search itself is not public.
 */
export async function lookupRobloxAssetAction(robloxId: string): Promise<RobloxLookupState> {
  await requireAdmin();
  const id = String(robloxId || "").trim();
  if (!/^\d{1,32}$/.test(id)) {
    return { ok: false, message: "Введите числовой Roblox ID." };
  }
  try {
    const res = await fetch(`https://economy.roblox.com/v2/assets/${id}/details`, {
      headers: { accept: "application/json", "user-agent": "DEWORLD-ROBLOX-MUSIC/1.0" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, message: `Roblox ответил статусом ${res.status}. Проверьте ID.` };
    }
    const json = (await res.json()) as {
      Name?: string;
      Description?: string;
      AssetTypeId?: number;
      Creator?: { Name?: string };
    };
    const name = String(json.Name || "").trim();
    if (!name) return { ok: false, message: "Roblox не вернул название для этого ID." };
    const description = String(json.Description || "").trim();
    const m = description.match(/Duration:\s*(\d+)\s*seconds/i);
    const durationSeconds = m ? Number(m[1]) : null;
    const assetTypeId = Number(json.AssetTypeId || 0);
    return {
      ok: true,
      message:
        assetTypeId === 3
          ? "Данные загружены из Roblox."
          : `Данные загружены, но тип ассета ${assetTypeId} не Audio (3). Проверьте ID.`,
      data: {
        name,
        creator: String(json.Creator?.Name || "").trim(),
        description,
        durationSeconds,
        assetTypeId,
      },
    };
  } catch {
    return { ok: false, message: "Не удалось получить данные из Roblox. Попробуйте позже." };
  }
}

const createTrackSchema = z.object({
  robloxId: z.string().trim().min(3).max(32).regex(/^\d+$/, "Roblox ID должен содержать только цифры."),
  title: z.string().trim().min(2).max(120),
  artist: z.string().trim().max(80).optional(),
  genre: z.string().trim().min(2).max(32),
  durationSeconds: z.string().trim().optional(),
  previewUrl: z.string().trim().optional(),
  description: z.string().trim().max(500).optional(),
  csrf: z.string().min(10),
});

export type AdminTrackState = { ok: boolean; message: string };

export async function createTrackAction(_prev: AdminTrackState, formData: FormData): Promise<AdminTrackState> {
  try {
    const raw = {
      robloxId: String(formData.get("robloxId") || ""),
      title: String(formData.get("title") || ""),
      artist: String(formData.get("artist") || ""),
      genre: String(formData.get("genre") || "other"),
      durationSeconds: String(formData.get("durationSeconds") || ""),
      previewUrl: String(formData.get("previewUrl") || ""),
      description: String(formData.get("description") || ""),
      csrf: String(formData.get("csrf") || ""),
    };
    const parsed = createTrackSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, message: "Проверьте поля. Roblox ID — только цифры, название обязательно." };
    await assertCsrf(parsed.data.csrf);
    const admin = await requireAdmin();

    const duration = parsed.data.durationSeconds ? Number(parsed.data.durationSeconds) : null;
    if (duration !== null && (!Number.isFinite(duration) || duration < 0 || duration > 36000)) {
      return { ok: false, message: "Длительность должна быть числом секунд (0–36000)." };
    }
    const previewUrl = parsed.data.previewUrl ? parsed.data.previewUrl : null;
    if (previewUrl && !/^https:\/\//i.test(previewUrl)) {
      return { ok: false, message: "Preview URL должен начинаться с https://"};
    }

    await dbQuery(
      `INSERT INTO tracks (roblox_id, title, artist, genre, duration_seconds, preview_url, description, created_by, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE)
       ON CONFLICT (roblox_id) DO UPDATE SET
         title = EXCLUDED.title,
         artist = EXCLUDED.artist,
         genre = EXCLUDED.genre,
         duration_seconds = EXCLUDED.duration_seconds,
         preview_url = EXCLUDED.preview_url,
         description = EXCLUDED.description,
         updated_at = NOW()`,
      [
        parsed.data.robloxId,
        parsed.data.title,
        parsed.data.artist || "",
        parsed.data.genre.toLowerCase(),
        duration,
        previewUrl,
        parsed.data.description || "",
        admin.id,
      ],
    );

    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, message: "Трек сохранён в каталоге." };
  } catch {
    return { ok: false, message: "Не удалось сохранить трек. Проверьте подключение к БД." };
  }
}
