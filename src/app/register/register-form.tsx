"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { registerAction, type ActionState } from "@/app/actions/auth";

const initialState: ActionState = { ok: false, message: "" };

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Создаём аккаунт..." : "Создать аккаунт"}
    </button>
  );
}

export function RegisterForm({ csrfToken }: { csrfToken: string }) {
  const [state, formAction] = useFormState(registerAction, initialState);
  const [csrf, setCsrf] = useState(csrfToken);

  useEffect(() => {
    const v = readCookie("rbm_csrf");
    if (v) setCsrf(v);
  }, []);

  return (
    <form action={formAction} style={{ display: "grid", gap: 20 }} noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state.message ? (
        <div className={`status-note ${state.ok ? "status-success" : "status-error"}`} role="alert">
          {state.message}
        </div>
      ) : null}

      <div>
        <label className="field-label" htmlFor="name">Имя</label>
        <input id="name" name="name" type="text" className="input" autoComplete="nickname" required minLength={2} maxLength={40} placeholder="Как вас называть в аккаунте" />
        <p className="field-hint">От 2 до 40 символов.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
      </div>

      <div>
        <label className="field-label" htmlFor="password">Пароль</label>
        <input id="password" name="password" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={128} />
        <p className="field-hint">Минимум 8 символов, минимум одна буква и одна цифра.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="confirmPassword">Повторите пароль</label>
        <input id="confirmPassword" name="confirmPassword" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={128} />
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.7, color: "var(--muted)" }}>
          <input type="checkbox" name="agree" required style={{ marginTop: 3 }} />
          <span>
            Я принимаю{" "}
            <Link href="/legal/terms" style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 3 }}>условия использования</Link>{" "}
            и даю{" "}
            <Link href="/legal/consent" style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 3 }}>согласие на обработку персональных данных</Link>.
          </span>
        </label>
      </div>

      <SubmitButton />

      <p style={{ margin: 0, fontSize: 14, color: "var(--muted)", lineHeight: 1.7 }}>
        Уже есть аккаунт?{" "}
        <Link href="/login" style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 3 }}>
          Войти
        </Link>
      </p>
    </form>
  );
}
