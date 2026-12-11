import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  description: "Политика конфиденциальности DEWORLD ROBLOX MUSIC: какие данные обрабатываются и зачем.",
  alternates: { canonical: "/legal/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Документ</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Политика конфиденциальности</h1>
        <p className="lead">Здесь описано, какие данные обрабатывает DEWORLD ROBLOX MUSIC, для каких целей и как с нами связаться по вопросам данных.</p>

        <div style={{ marginTop: 40, display: "grid", gap: 32, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>1. Оператор</h2>
            <p style={{ margin: 0 }}>
              Оператор сервиса DEWORLD ROBLOX MUSIC (rbmusic.de-world.net) — проект DEWORLD. Контакт для обращений по персональным данным:{" "}
              <a href="mailto:privacy@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>privacy@de-world.net</a>.
              Перед публичным запуском владелец проекта публикует полные реквизиты оператора (ФИО/наименование, адрес, ОГРН/ИНН при наличии).
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>2. Какие данные мы обрабатываем</h2>
            <p style={{ margin: 0 }}>Мы обрабатываем только данные, которые нужны для работы сервиса:</p>
            <ul style={{ margin: "12px 0 0", paddingLeft: 20 }}>
              <li>Данные аккаунта: email, имя (ник), хэш пароля.</li>
              <li>Данные сессии: технический идентификатор сессии, срок действия, IP/ User-Agent в обезличенном или ограниченном виде для защиты от злоупотреблений.</li>
              <li>Действия в сервисе: лайки и избранные треки.</li>
              <li>Технические данные: cookie, необходимые для входа и безопасности.</li>
              <li>Обращения в поддержку: данные, которые вы сами отправляете на email.</li>
            </ul>
            <p style={{ margin: "12px 0 0" }}>Мы не запрашиваем лишние данные и не продаём персональные данные.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>3. Цели обработки</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Регистрация и авторизация пользователя.</li>
              <li>Сохранение избранного и лайков.</li>
              <li>Безопасность аккаунтов, предотвращение злоупотреблений и подборов паролей.</li>
              <li>Ответы на обращения и запросы по данным.</li>
              <li>Соблюдение требований законодательства РФ.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>4. Правовые основания</h2>
            <p style={{ margin: 0 }}>
              Обработка осуществляется на основании согласия пользователя (при регистрации и в случаях, где требуется согласие), а также когда обработка необходима для предоставления функционала сервиса и обеспечения его безопасности (152-ФЗ).
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>5. Хранение и защита</h2>
            <p style={{ margin: 0 }}>
              Пароли хранятся только в виде криптографического хэша. Доступ к админке ограничен ролью администратора. Передача данных по сети выполняется по HTTPS. База данных доступна только серверной стороне приложения; запросы к БД параметризованы.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>6. Передача третьим лицам</h2>
            <p style={{ margin: 0 }}>
              Данные могут обрабатываться инфраструктурными провайдерами, необходимыми для работы сервиса (хостинг/БД), в пределах договора и целей обработки. Сторонние SDK не подключаются без необходимости и проверки. Аналитика, если будет включена, подключается только после согласия пользователя.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>7. Ваши права</h2>
            <p style={{ margin: 0 }}>
              Вы можете запросить информацию об обработке данных, уточнение, ограничение обработки или удаление данных. Для этого используйте страницу{" "}
              <Link href="/legal/data-request" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>запроса на удаление данных</Link>{" "}
              или напишите на <a href="mailto:privacy@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>privacy@de-world.net</a>.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>8. Срок хранения</h2>
            <p style={{ margin: 0 }}>
              Данные аккаунта хранятся до удаления аккаунта или запроса пользователя, если иное не требуется по закону. Технические журналы и записи о попытках входа хранятся ограниченный срок, необходимый для безопасности.
            </p>
          </section>

          <p style={{ margin: 0, fontSize: 13 }}>
            Актуальная версия: 06.12.2026. Перед публичным запуском владелец должен проверить документ с юристом и заполнить реквизиты оператора.
          </p>
        </div>
      </div>
    </div>
  );
}
