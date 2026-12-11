import type { Metadata } from "next";
import { requireAdmin, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { dbQuery, dbOne } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { cleanupLoginAttemptsAction } from "@/app/actions/admin";
import { AdminTrackForm } from "./track-form";
import { AdminSettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Админка",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdmin();
  const csrfToken = (await getCsrfTokenForCurrentSession()) || "";
  const settings = await getSiteSettings();

  const [recent, stats] = await Promise.all([
    dbQuery<{ id: string; roblox_id: string; title: string; genre: string; is_published: boolean }>(
      `SELECT id, roblox_id, title, genre, is_published
       FROM tracks
       ORDER BY created_at DESC
       LIMIT 20`,
    ).catch(() => null),
    dbOne<{ tracks: string; users: string; likes: string }>(
      `SELECT
        (SELECT COUNT(*)::text FROM tracks) AS tracks,
        (SELECT COUNT(*)::text FROM users) AS users,
        (SELECT COUNT(*)::text FROM track_likes) AS likes`,
    ).catch(() => null),
  ]);

  return (
    <div className="container-shell section-space">
      <span className="eyebrow">Администрирование</span>
      <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Админка DEWORLD ROBLOX MUSIC</h1>
      <p className="lead" style={{ marginBottom: 32 }}>
        Управление каталогом, настройками сайта и техническими действиями.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24, padding: "24px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 40 }}>
        <div><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Треков</div><div style={{ fontSize: 24, fontWeight: 600 }}>{stats?.tracks ?? "—"}</div></div>
        <div><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Пользователей</div><div style={{ fontSize: 24, fontWeight: 600 }}>{stats?.users ?? "—"}</div></div>
        <div><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Лайков</div><div style={{ fontSize: 24, fontWeight: 600 }}>{stats?.likes ?? "—"}</div></div>
      </div>

      <section style={{ marginBottom: 56 }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Настройки сайта</h2>
        <p style={{ margin: "0 0 24px", color: "var(--muted)", lineHeight: 1.75, maxWidth: 720 }}>
          Эти настройки хранятся в БД. Объявление показывается на главной странице.
        </p>
        <AdminSettingsForm
          csrfToken={csrfToken}
          announcement={settings.announcement}
          supportEmail={settings.supportEmail}
          legalEmail={settings.legalEmail}
        />
      </section>

      <section style={{ marginBottom: 56, paddingTop: 24, borderTop: "1px solid var(--line)" }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Добавить или обновить трек</h2>
        <p style={{ margin: "0 0 24px", color: "var(--muted)", lineHeight: 1.75, maxWidth: 720 }}>
          Если Roblox ID уже существует, запись обновится.
        </p>
        <AdminTrackForm csrfToken={csrfToken} />
      </section>

      <section style={{ marginBottom: 56, paddingTop: 24, borderTop: "1px solid var(--line)" }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Технические действия</h2>
        <p style={{ margin: "0 0 16px", color: "var(--muted)", lineHeight: 1.75, maxWidth: 720 }}>
          Очистка старых записей попыток входа (старше 2 дней).
        </p>
        <form action={cleanupLoginAttemptsAction}>
          <input type="hidden" name="csrf" value={csrfToken} />
          <button type="submit" className="btn btn-secondary">Очистить старые попытки входа</button>
        </form>
      </section>

      <div style={{ marginTop: 8, paddingTop: 24, borderTop: "1px solid var(--line)" }}>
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
