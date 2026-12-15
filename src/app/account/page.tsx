import type { Metadata } from "next";
import Link from "next/link";
import { requireUser, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { dbOne } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Аккаунт",
  description: "Настройки аккаунта DEWORLD ROBLOX MUSIC.",
  robots: { index: false, follow: true },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const csrfToken = await getCsrfTokenForCurrentSession();
  const sp = await searchParams;
  const welcome = sp.welcome === "1";

  const stats = await dbOne<{ likes: string; favorites: string; plan: string; submissions: string }>(
    `SELECT
      (SELECT COUNT(*)::text FROM track_likes WHERE user_id = $1) AS likes,
      (SELECT COUNT(*)::text FROM track_favorites WHERE user_id = $1) AS favorites,
      (SELECT plan FROM users WHERE id = $1) AS plan,
      (SELECT COUNT(*)::text FROM track_submissions WHERE user_id = $1) AS submissions`,
    [user.id],
  ).catch(() => null);

  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 760 }}>
        <span className="eyebrow">Аккаунт</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Привет, {user.displayName}</h1>
        <p className="lead">
          Здесь собраны ваши сохранённые треки и настройки аккаунта.
        </p>

        {welcome ? (
          <div className="status-note status-success" style={{ marginTop: 24 }} role="status">
            Аккаунт создан. Теперь вы можете сохранять треки в избранное.
          </div>
        ) : null}

        <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32, paddingTop: 24, borderTop: "1px solid var(--line)" }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Email</div>
            <div style={{ fontSize: 16, wordBreak: "break-word" }}>{user.email}</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Роль</div>
            <div style={{ fontSize: 16 }}>{user.role === "admin" ? "Администратор" : "Пользователь"}</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>В избранном</div>
            <div style={{ fontSize: 16 }}>{stats?.favorites ?? "—"} треков</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Лайков</div>
            <div style={{ fontSize: 16 }}>{stats?.likes ?? "—"}</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>План</div>
            <div style={{ fontSize: 16 }}>{stats?.plan === "pro" ? "Pro" : "Бесплатный"}</div>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Отправлено ID</div>
            <div style={{ fontSize: 16 }}>{stats?.submissions ?? "—"}</div>
          </div>
        </div>

        <div style={{ marginTop: 32, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/favorites" className="btn btn-primary">Открыть избранное</Link>
          <Link href="/submit" className="btn btn-secondary">Загрузить Roblox ID</Link>
          <Link href="/catalog" className="btn btn-secondary">Перейти в каталог</Link>
        </div>

        <div style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid var(--line)", display: "grid", gap: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Управление данными</div>
            <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14, maxWidth: 640 }}>
              Вы можете запросить удаление аккаунта и персональных данных. Мы обработаем запрос по инструкции на странице ниже.
            </p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Link href="/legal/data-request" className="btn btn-secondary">Запросить удаление данных</Link>
            <form action={logoutAction}>
              <input type="hidden" name="csrf" value={csrfToken ?? ""} />
              <button type="submit" className="btn btn-ghost">Выйти из аккаунта</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
