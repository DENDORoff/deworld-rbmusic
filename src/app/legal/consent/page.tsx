import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Согласие на обработку персональных данных",
  description: "Текст согласия на обработку персональных данных для пользователей DEWORLD ROBLOX MUSIC.",
  alternates: { canonical: "/legal/consent" },
};

export default function ConsentPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Документ</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Согласие на обработку персональных данных</h1>
        <p className="lead">Текст согласия, которое пользователь принимает при регистрации в DEWORLD ROBLOX MUSIC.</p>
        <div style={{ marginTop: 40, display: "grid", gap: 24, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <p style={{ margin: 0 }}>
            Регистрируясь в сервисе DEWORLD ROBLOX MUSIC (rbmusic.de-world.net), я свободно, своей волей и в своём интересе даю согласие оператору сервиса DEWORLD (реквизиты публикуются владельцем проекта перед публичным запуском) на обработку моих персональных данных:
          </p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>email;</li>
            <li>имя (никнейм), указанное при регистрации;</li>
            <li>технические данные, необходимые для работы аккаунта и безопасности (cookie сессии, данные о входе в ограниченном объёме).</li>
          </ul>
          <p style={{ margin: 0 }}>
            Цели обработки: создание и обслуживание аккаунта, сохранение избранного и лайков, обеспечение безопасности сервиса, обработка обращений.
          </p>
          <p style={{ margin: 0 }}>
            Действия с данными: сбор, запись, хранение, использование, уточнение, удаление/уничтожение при отзыве согласия или достижении целей обработки.
          </p>
          <p style={{ margin: 0 }}>
            Согласие действует до его отзыва. Отзыв можно направить на{" "}
            <a href="mailto:privacy@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>privacy@de-world.net</a>.
            Отзыв согласия может привести к удалению аккаунта и невозможности пользоваться функциями, требующими авторизации.
          </p>
          <p style={{ margin: 0, fontSize: 13 }}>
            Перед публичным запуском документ должен быть проверен владельцем проекта на соответствие актуальным требованиям 152-ФЗ и порядку уведомления РКН.
          </p>
        </div>
      </div>
    </div>
  );
}
