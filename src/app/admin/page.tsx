import type { Metadata } from "next";
import { requireAdmin, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { AdminTrackForm } from "./track-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Админка",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdmin();
  const csrfToken = (await getCsrfTokenForCurrentSession()) || "";

  const recent = await dbQuery<{ id: string; roblox_id: string; title: string; genre: string; is_published: boolean }>(
    `SELECT id, roblox_id, title, genre, is_published
     FROM tracks
     ORDER BY created_at DESC
     LIMIT 20`,
  ).catch(() => null);

  return (
    <div className="container-shell section-space">
      <span className="eyebrow">Администрирование</span>
      <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Добавить или обновить трек</h1>
      <p className="lead" style={{ marginBottom: 32 }}>
        Форма сохраняет трек в каталог. Если Roblox ID уже существует, запись обновится.
      </p>

      <AdminTrackForm csrfToken={csrfToken} />

      <div style={{ marginTop: 56, paddingTop: 24, borderTop: "1px solid var(--line)" }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Последние треки</h2>
        {!recent ? (
          <div className="status-note status-error">Не удалось загрузить список треков.</div>
        ) : recent.rows.length === 0 ? (
          <div className="status-note">В каталоге пока нет треков.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "var(--muted)" }}>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Название</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Roblox ID</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Жанр</th>
                  <th style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>Статус</th>
                </tr>
              </thead>
              <tbody>
                {recent.rows.map((t: { id: string; roblox_id: string; title: string; genre: string; is_published: boolean }) => (
                  <tr key={t.id}>
                    <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>{t.title}</td>
                    <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)", fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>{t.roblox_id}</td>
                    <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>{t.genre}</td>
                    <td style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>{t.is_published ? "Опубликован" : "Скрыт"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
