"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { loginAction, type ActionState } from "@/app/actions/auth";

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
      {pending ? "Входим..." : "Войти"}
    </button>
  );
}

export function LoginForm({ csrfToken, nextPath }: { csrfToken: string; nextPath: string }) {
  const [state, formAction] = useFormState(loginAction, initialState);
  const [csrf, setCsrf] = useState(csrfToken);

  useEffect(() => {
    const v = readCookie("rbm_csrf");
    if (v) setCsrf(v);
  }, []);

  return (
    <form action={formAction} style={{ display: "grid", gap: 20 }} noValidate>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="next" value={nextPath} />
      {/* Honeypot */}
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
        <label className="field-label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
          <label className="field-label" htmlFor="password" style={{ marginBottom: 8 }}>Пароль</label>
        </div>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required maxLength={128} />
      </div>

      <SubmitButton />

      <p style={{ margin: 0, fontSize: 14, color: "var(--muted)", lineHeight: 1.7 }}>
        Нет аккаунта?{" "}
        <Link href="/register" style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 3 }}>
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
