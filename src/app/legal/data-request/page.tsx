import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Запрос на удаление данных",
  description: "Как запросить удаление аккаунта и персональных данных в DEWORLD ROBLOX MUSIC.",
  alternates: { canonical: "/legal/data-request" },
};

export default function DataRequestPage() {
  const subject = encodeURIComponent("Запрос на удаление данных DEWORLD ROBLOX MUSIC");
  const body = encodeURIComponent(
    "Здравствуйте!\n\nПрошу удалить мой аккаунт и персональные данные в DEWORLD ROBLOX MUSIC.\n\nEmail аккаунта: \nПричина (необязательно): \n\nПодтверждаю, что обращение отправлено с email, привязанного к аккаунту.",
  );
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Данные</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Запрос на удаление данных</h1>
        <p className="lead">Вы можете запросить удаление аккаунта и связанных персональных данных.</p>
        <div style={{ marginTop: 40, display: "grid", gap: 24, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <p style={{ margin: 0 }}>
            Отправьте письмо на{" "}
            <a href="mailto:privacy@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>privacy@de-world.net</a>{" "}
            с email, привязанного к аккаунту. Мы используем этот адрес для подтверждения запроса.
          </p>
          <div>
            <a className="btn btn-primary" href={`mailto:privacy@de-world.net?subject=${subject}&body=${body}`}>
              Подготовить письмо
            </a>
          </div>
          <div>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>Что будет удалено</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>аккаунт (email, имя, хэш пароля);</li>
              <li>активные сессии;</li>
              <li>лайки и избранное, связанные с аккаунтом.</li>
            </ul>
          </div>
          <p style={{ margin: 0, fontSize: 13 }}>
            Некоторые технические записи могут храниться ограниченный срок, если это необходимо для безопасности или по требованиям закона.
          </p>
        </div>
      </div>
    </div>
  );
}
