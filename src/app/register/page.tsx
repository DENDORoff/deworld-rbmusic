import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCsrfTokenForCurrentSession, getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "./register-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Регистрация",
  description: "Создайте аккаунт DEWORLD ROBLOX MUSIC, чтобы сохранять избранные треки и лайки.",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: true },
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  const csrfToken = (await getCsrfTokenForCurrentSession()) || "";

  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 520 }}>
        <span className="eyebrow">Аккаунт</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Создать аккаунт DEWORLD ROBLOX MUSIC</h1>
        <p className="lead" style={{ marginBottom: 32 }}>
          Аккаунт нужен, чтобы лайкать треки и сохранять избранное. Бесплатно.
        </p>
        <RegisterForm csrfToken={csrfToken} />
      </div>
    </div>
  );
}
