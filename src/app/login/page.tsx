import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCsrfTokenForCurrentSession, getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Вход",
  description: "Вход в аккаунт DEWORLD ROBLOX MUSIC для сохранения избранного и лайков.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  const csrfToken = (await getCsrfTokenForCurrentSession()) || "";
  const sp = await searchParams;
  const nextPath = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";

  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 520 }}>
        <span className="eyebrow">Аккаунт</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Вход в DEWORLD ROBLOX MUSIC</h1>
        <p className="lead" style={{ marginBottom: 32 }}>
          Войдите, чтобы сохранять треки в избранное и собирать свои подборки.
        </p>
        <LoginForm csrfToken={csrfToken} nextPath={nextPath} />
        <p className="field-hint" style={{ marginTop: 24 }}>
          Если вы забыли пароль, напишите на{" "}
          <a href="mailto:support@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>support@de-world.net</a>{" "}
          с адреса, на который зарегистрирован аккаунт.
        </p>
      </div>
    </div>
  );
}
