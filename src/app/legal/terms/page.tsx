import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Условия использования",
  description: "Условия использования сервиса DEWORLD ROBLOX MUSIC.",
  alternates: { canonical: "/legal/terms" },
};

export default function TermsPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Документ</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Условия использования</h1>
        <p className="lead">Правила использования каталога DEWORLD ROBLOX MUSIC.</p>
        <div style={{ marginTop: 40, display: "grid", gap: 32, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>1. О сервисе</h2>
            <p style={{ margin: 0 }}>DEWORLD ROBLOX MUSIC — каталог музыкальных ID для Roblox с функциями поиска, прослушивания превью (если доступно), копирования ID, аккаунта, лайков и избранного. Сервис не аффилирован с Roblox Corporation.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>2. Аккаунт</h2>
            <p style={{ margin: 0 }}>Вы несёте ответственность за сохранность доступа к своему аккаунту. Запрещено пытаться получить доступ к чужим аккаунтам, обходить ограничения или мешать работе сервиса.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>3. Контент и права</h2>
            <p style={{ margin: 0 }}>ID и аудиоматериалы могут принадлежать их правообладателям и платформе Roblox. Пользователь самостоятельно проверяет, имеет ли право использовать аудио в своём опыте. По жалобе правообладателя контент может быть удалён.</p>
            <p style={{ margin: "12px 0 0" }}>Отправляя Roblox ID через форму загрузки, вы подтверждаете, что не нарушаете права третьих лиц и соглашаетесь с модерацией. Отправленные ID хранятся вместе с вашим аккаунтом и статусом проверки; отклонённые можно отправить повторно.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>4. Ограничение ответственности</h2>
            <p style={{ margin: 0 }}>Сервис предоставляется «как есть». Мы стараемся поддерживать актуальность каталога, но не гарантируем доступность каждого Roblox ID или превью в любой момент.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>5. Платные функции</h2>
            <p style={{ margin: 0 }}>На момент публикации платные функции не активны. Если они появятся, условия, цена и порядок возврата будут опубликованы заранее. См. <Link href="/legal/refund" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>политику возврата</Link>.</p>
          </section>
          <section>
            <h2 style={{ fontSize: 20, color: "var(--ink)", margin: "0 0 12px" }}>6. Контакты</h2>
            <p style={{ margin: 0 }}>Поддержка: <a href="mailto:support@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>support@de-world.net</a>. Правообладателям: <a href="mailto:legal@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>legal@de-world.net</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
