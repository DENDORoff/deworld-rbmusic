import Link from "next/link";

const productLinks = [
  { href: "/catalog", label: "Каталог" },
  { href: "/favorites", label: "Избранное" },
  { href: "/submit", label: "Загрузить Roblox ID" },
  { href: "/pricing", label: "Тарифы и планы" },
  { href: "/account", label: "Аккаунт" },
];

const legalLinks = [
  { href: "/legal/privacy", label: "Политика конфиденциальности" },
  { href: "/legal/terms", label: "Условия использования" },
  { href: "/legal/cookies", label: "Политика cookie" },
  { href: "/legal/consent", label: "Согласие на обработку данных" },
  { href: "/legal/refund", label: "Политика возврата средств" },
  { href: "/legal/data-request", label: "Запрос на удаление данных" },
];

export function SiteFooter() {
  return (
    <footer style={{ borderTop: "1px solid var(--line)", marginTop: 72 }}>
      <div className="container-shell" style={{ paddingTop: 40, paddingBottom: 32 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 32 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 650, letterSpacing: "-0.02em" }}>DEWORLD ROBLOX MUSIC</div>
            <p style={{ marginTop: 12, marginBottom: 0, color: "var(--muted)", lineHeight: 1.75, maxWidth: 320, fontSize: 14 }}>
              Каталог музыки для Roblox от DEWORLD: слушайте превью, копируйте ID и собирайте подборки по жанрам.
            </p>
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 12 }}>Продукт</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {productLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} style={{ fontSize: 14, color: "var(--muted)" }}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 12 }}>Документы и данные</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} style={{ fontSize: 14, color: "var(--muted)" }}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 12 }}>Контакты и реквизиты</div>
            <div style={{ display: "grid", gap: 10, fontSize: 14, color: "var(--muted)", lineHeight: 1.7 }}>
              <div>
                <span style={{ color: "var(--ink)" }}>Сервис:</span> DEWORLD ROBLOX MUSIC (проект DEWORLD)
              </div>
              <div>
                <span style={{ color: "var(--ink)" }}>Домен:</span> rbmusic.de-world.net
              </div>
              <div>
                <span style={{ color: "var(--ink)" }}>Email для обращений:</span>{" "}
                <a href="mailto:support@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>support@de-world.net</a>
              </div>
              <div>
                <span style={{ color: "var(--ink)" }}>Правообладателям:</span>{" "}
                <a href="mailto:legal@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>legal@de-world.net</a>
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                Полные реквизиты оператора персональных данных указываются владельцем проекта перед публичным запуском.
              </div>
            </div>
          </div>
        </div>

        <div className="divider" style={{ marginTop: 32, marginBottom: 16 }} />
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", fontSize: 13, color: "var(--muted)" }}>
          <span>© {new Date().getFullYear()} DEWORLD ROBLOX MUSIC. Не аффилирован с Roblox Corporation.</span>
          <span>Музыкальные ID принадлежат их правообладателям.</span>
        </div>
      </div>
    </footer>
  );
}
