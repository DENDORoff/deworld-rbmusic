"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { setUserPlanAction, type PlanState } from "@/app/actions/submissions";

const initial: PlanState = { ok: false, message: "" };

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" className="btn btn-secondary" disabled={pending}>{pending ? "Обновляем..." : "Обновить план"}</button>;
}

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

export function AdminPlanForm({ csrfToken }: { csrfToken: string }) {
  const [state, action] = useFormState(setUserPlanAction, initial);
  const [csrf] = useState(() => csrfToken || readCookie("rbm_csrf"));
  return (
    <form action={action} style={{ display: "grid", gap: 16, maxWidth: 760 }}>
      <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />
      {state.message ? <div className={`status-note ${state.ok ? "status-success" : "status-error"}`}>{state.message}</div> : null}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 160px auto", gap: 12, alignItems: "end" }}>
        <div>
          <label className="field-label" htmlFor="planEmail">Email пользователя</label>
          <input id="planEmail" name="email" type="email" className="input" required placeholder="user@example.com" />
        </div>
        <div>
          <label className="field-label" htmlFor="plan">План</label>
          <select id="plan" name="plan" className="select" defaultValue="pro">
            <option value="free">free</option>
            <option value="pro">pro</option>
          </select>
        </div>
        <Submit />
      </div>
      <p className="field-hint" style={{ margin: 0 }}>
        Pro включает массовую загрузку ID. Оплата пока не подключена — план выдаётся вручную.
      </p>
    </form>
  );
}
