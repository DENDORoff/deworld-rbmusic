import Link from "next/link";
import Image from "next/image";
import type { SessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export function SiteHeader({
  user,
  csrfToken,
}: {
  user: SessionUser | null;
  csrfToken: string | null;
}) {
  return (
    <header style={{ borderBottom: "1px solid var(--line)", background: "rgba(18,22,20,0.92)", backdropFilter: "blur(8px)", position: "sticky", top: 0, zIndex: 40 }}>
      <div className="container-shell" style={{ minHeight: 72, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, paddingTop: 12, paddingBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
          <Link href="/" className="link-focus" aria-label="DEWORLD ROBLOX MUSIC — на главную" style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
            <Image src="/icon-512.png" alt="" width={38} height={38} priority style={{ borderRadius: 10, border: "1px solid var(--line)" }} />
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
              <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "0.04em", color: "var(--ink)" }}>DEWORLD</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)", letterSpacing: "0.16em", textTransform: "uppercase", marginTop: 4 }}>ROBLOX MUSIC</span>
            </span>
          </Link>
          <nav aria-label="Основная навигация" style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <Link className="link-focus" href="/catalog" style={{ fontSize: 14, color: "var(--muted)" }}>Каталог</Link>
            <Link className="link-focus" href="/favorites" style={{ fontSize: 14, color: "var(--muted)" }}>Избранное</Link>
            <Link className="link-focus" href="/submit" style={{ fontSize: 14, color: "var(--muted)" }}>Загрузить ID</Link>
            <Link className="link-focus" href="/pricing" style={{ fontSize: 14, color: "var(--muted)" }}>Тарифы</Link>
            {user?.role === "admin" && (
              <Link className="link-focus" href="/admin" style={{ fontSize: 14, color: "var(--muted)" }}>Админка</Link>
            )}
          </nav>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {user ? (
            <>
              <Link className="link-focus" href="/account" style={{ fontSize: 14, color: "var(--muted)" }}>
                {user.displayName}
              </Link>
              <form action={logoutAction}>
                <input type="hidden" name="csrf" value={csrfToken ?? ""} />
                <button type="submit" className="btn btn-secondary" style={{ minHeight: 40, paddingLeft: 14, paddingRight: 14 }}>
                  Выйти
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost">Войти</Link>
              <Link href="/register" className="btn btn-primary">Создать аккаунт</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
