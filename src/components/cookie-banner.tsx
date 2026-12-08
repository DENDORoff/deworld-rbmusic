"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "rbm_cookie_consent";

type ConsentValue = "accepted" | "declined";

function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "accepted" || v === "declined") return v;
  } catch {
    // ignore
  }
  return null;
}

function writeConsent(value: ConsentValue) {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // ignore
  }
  const maxAge = 60 * 60 * 24 * 180;
  document.cookie = `${KEY}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
  window.dispatchEvent(new Event("rbm-consent-change"));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("rbm-consent-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("rbm-consent-change", cb);
  };
}

export function CookieBanner() {
  const consent = useSyncExternalStore(subscribe, readConsent, () => "accepted" as ConsentValue | null);
  const visible = consent === null;

  if (!visible) return null;

  const decide = (value: ConsentValue) => {
    writeConsent(value);
  };

  return (
    <div
      role="dialog"
      aria-label="Настройка cookie"
      aria-live="polite"
      style={{
        position: "fixed",
        left: 16,
        right: 16,
        bottom: 16,
        zIndex: 60,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        className="surface"
        style={{
          width: "min(920px, 100%)",
          padding: 20,
          boxShadow: "0 8px 28px rgba(28,32,29,0.08)",
          display: "flex",
          gap: 16,
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <div style={{ maxWidth: 620 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>Cookie и технические данные</div>
          <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.75, color: "var(--muted)" }}>
            Мы используем необходимые cookie для работы входа в аккаунт и безопасности сессии. Аналитические cookie
            подключаются только после вашего согласия.{" "}
            <Link href="/legal/cookies" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>Подробнее</Link>
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-secondary" onClick={() => decide("declined")}>
            Только необходимые
          </button>
          <button type="button" className="btn btn-primary" onClick={() => decide("accepted")}>
            Принять
          </button>
        </div>
      </div>
    </div>
  );
}
