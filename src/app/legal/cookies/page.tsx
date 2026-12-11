import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика cookie",
  description: "Как DEWORLD ROBLOX MUSIC использует cookie.",
  alternates: { canonical: "/legal/cookies" },
};

export default function CookiesPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Документ</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Политика использования cookie</h1>
        <p className="lead">Какие cookie использует DEWORLD ROBLOX MUSIC и зачем.</p>
        <div style={{ marginTop: 40, display: "grid", gap: 32, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>Необходимые cookie</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong style={{ color: "var(--ink)" }}>rbm_session</strong> — сессия входа (HttpOnly). Нужна для работы аккаунта.</li>
              <li><strong style={{ color: "var(--ink)" }}>rbm_csrf</strong> — защита форм от CSRF.</li>
              <li><strong style={{ color: "var(--ink)" }}>rbm_anon</strong> — временный технический cookie для защиты форм до входа.</li>
              <li><strong style={{ color: "var(--ink)" }}>rbm_cookie_consent</strong> — ваш выбор по cookie.</li>
            </ul>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>Аналитические cookie</h2>
            <p style={{ margin: 0 }}>По умолчанию не включаются. Если аналитика будет подключена, она запустится только после вашего согласия в баннере.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>Как изменить выбор</h2>
            <p style={{ margin: 0 }}>Вы можете очистить cookie сайта в настройках браузера. После этого баннер выбора появится снова.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
