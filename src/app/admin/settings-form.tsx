"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { updateSettingsAction, type AdminSettingsState } from "@/app/actions/admin";

const initial: AdminSettingsState = { ok: false, message: "" };

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Сохраняем..." : "Сохранить настройки"}</button>;
}

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

export function AdminSettingsForm({
  csrfToken,
  announcement,
  supportEmail,
  legalEmail,
}: {
  csrfToken: string;
  announcement: string;
  supportEmail: string;
  legalEmail: string;
}) {
  const [state, action] = useFormState(updateSettingsAction, initial);
  const [csrf] = useState(() => csrfToken || readCookie("rbm_csrf"));
  return (
    <form action={action} style={{ display: "grid", gap: 20, maxWidth: 760 }}>
      <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />
      {state.message ? <div className={`status-note ${state.ok ? "status-success" : "status-error"}`} role="status">{state.message}</div> : null}
      <div>
        <label className="field-label" htmlFor="announcement">Объявление на сайте (необязательно)</label>
        <input id="announcement" name="announcement" className="input" maxLength={300} defaultValue={announcement} placeholder="Например: Добавили 20 новых треков в жанре Lo-fi" />
        <p className="field-hint">Показывается вверху главной страницы. Оставьте пустым, чтобы скрыть.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div>
          <label className="field-label" htmlFor="supportEmail">Email поддержки</label>
          <input id="supportEmail" name="supportEmail" type="email" className="input" defaultValue={supportEmail} required />
        </div>
        <div>
          <label className="field-label" htmlFor="legalEmail">Email по данным/правовым вопросам</label>
          <input id="legalEmail" name="legalEmail" type="email" className="input" defaultValue={legalEmail} required />
        </div>
      </div>
      <div><Submit /></div>
    </form>
  );
}
