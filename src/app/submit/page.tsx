import type { Metadata } from "next";
import Link from "next/link";
import { requireUser, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { dbOne, dbQuery } from "@/lib/db";
import { FREE_DAILY_LIMIT, PRO_DAILY_LIMIT, PRO_BULK_MAX } from "@/lib/submission-shared";
import { SubmitForm } from "./submit-form";

export const dynamic = "force-dynamic";
// Bulk lookups call the Roblox API for every ID; give the function room.
export const maxDuration = 60;

export const metadata: Metadata = {
  title: "Загрузить Roblox ID",
  description: "Отправьте свои Roblox ID музыки: система проверит их в Roblox, а после модерации они появятся в каталоге.",
  alternates: { canonical: "/submit" },
  robots: { index: false, follow: true },
};

const statusLabel: Record<string, { text: string; cls: string }> = {
  pending: { text: "На проверке", cls: "pill" },
  approved: { text: "Опубликован", cls: "pill" },
  rejected: { text: "Отклонён", cls: "pill" },
};

export default async function SubmitPage() {
  const user = await requireUser();
  const csrfToken = (await getCsrfTokenForCurrentSession()) || "";

  const [planRow, submissions, usedRow] = await Promise.all([
    dbOne<{ plan: string }>(`SELECT plan FROM users WHERE id = $1`, [user.id]).catch(() => null),
    dbQuery<{ id: string; roblox_id: string; title: string; status: string; created_at: Date }>(
      `SELECT id, roblox_id, title, status, created_at
       FROM track_submissions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [user.id],
    ).catch(() => null),
    dbOne<{ used: number }>(
      `SELECT COUNT(*)::int AS used FROM track_submissions
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '1 day'`,
      [user.id],
    ).catch(() => null),
  ]);

  const isPro = planRow?.plan === "pro" || user.role === "admin";
  const limit = isPro ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT;
  const used = usedRow?.used ?? 0;

  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 760 }}>
        <span className="eyebrow">Ваши ID</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Загрузить Roblox ID</h1>
        <p className="lead">
          Вставьте ID аудио из Roblox — мы проверим через публичный API Roblox, что ассет существует и является звуком,
          а после проверки модератором трек появится в каталоге.
        </p>
        <p style={{ marginTop: 16, fontSize: 14, color: "var(--muted)" }}>
          План: <strong style={{ color: "var(--ink)" }}>{isPro ? "Pro" : "Бесплатный"}</strong> · Использовано сегодня: {used} из {limit}
        </p>
      </div>

      <div style={{ marginTop: 40, paddingTop: 32, borderTop: "1px solid var(--line)" }}>
        <SubmitForm
          csrfToken={csrfToken}
          isPro={isPro}
          freeLimit={FREE_DAILY_LIMIT}
          proLimit={PRO_DAILY_LIMIT}
          bulkMax={PRO_BULK_MAX}
        />
      </div>

      <section style={{ marginTop: 56, paddingTop: 24, borderTop: "1px solid var(--line)", maxWidth: 900 }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Последние отправки</h2>
        {!submissions ? (
          <div className="status-note status-error">Не удалось загрузить список отправок.</div>
        ) : submissions.rows.length === 0 ? (
          <div className="status-note">Пока нет отправок. Добавьте первый ID выше.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "var(--muted)" }}>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>ID</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Название</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Статус</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Дата</th>
                </tr>
              </thead>
              <tbody>
                {submissions.rows.map((s: { id: string; roblox_id: string; title: string; status: string; created_at: Date }) => {
                  const st = statusLabel[s.status] ?? statusLabel.pending;
                  return (
                    <tr key={s.id}>
                      <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)", fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>{s.roblox_id}</td>
                      <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>{s.title || "—"}</td>
                      <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>
                        <span className={st.cls}>{st.text}</span>
                      </td>
                      <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)", color: "var(--muted)" }}>
                        {new Date(s.created_at).toLocaleDateString("ru-RU")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ marginTop: 20, fontSize: 13, color: "var(--muted)", lineHeight: 1.75 }}>
          Отправляя ID, вы подтверждаете, что не нарушаете права правообладателей. Отклонённые ID можно отправить повторно.
          Подробнее — в{" "}
          <Link href="/legal/terms" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>условиях использования</Link>.
        </p>
      </section>
    </div>
  );
}
