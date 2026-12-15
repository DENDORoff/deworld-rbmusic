import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Тарифы",
  description: "Тарифы DEWORLD ROBLOX MUSIC: базовый доступ к каталогу бесплатный. Планы с расширенными функциями будут объявлены заранее.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 760 }}>
        <span className="eyebrow">Тарифы</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Понятные условия без скрытых платежей</h1>
        <p className="lead">
          Сейчас каталог DEWORLD ROBLOX MUSIC доступен бесплатно: поиск, прослушивание превью, копирование ID и базовый аккаунт с избранным.
        </p>
      </div>

      <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 40, borderTop: "1px solid var(--line)", paddingTop: 32 }}>
        <div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Сейчас</div>
          <div style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em", marginBottom: 8 }}>Бесплатно</div>
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14, marginBottom: 16 }}>
            Для личного использования и подбора музыки в Roblox-опытах.
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, color: "var(--ink)", lineHeight: 1.9, fontSize: 14 }}>
            <li>Поиск и фильтры по жанрам</li>
            <li>Копирование Roblox ID</li>
            <li>Превью, когда оно доступно</li>
            <li>Аккаунт, лайки и избранное</li>
          </ul>
          <div style={{ marginTop: 20 }}>
            <Link href="/catalog" className="btn btn-primary">Открыть каталог</Link>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Планируется</div>
          <div style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em", marginBottom: 8 }}>Pro</div>
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14, marginBottom: 16 }}>
            Расширенные возможности будут запускаться только после публичного объявления цены и условий.
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, color: "var(--ink)", lineHeight: 1.9, fontSize: 14 }}>
            <li>Массовая загрузка Roblox ID из текстового файла</li>
            <li>Повышенные суточные лимиты отправок</li>
            <li>Расширенные подборки и коллекции</li>
            <li>Приоритетные функции по запросам</li>
          </ul>
          <p style={{ marginTop: 16, marginBottom: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.75 }}>
            До запуска платных тарифов оплата на сайте не принимается. Цена, срок и условия возврата будут опубликованы отдельно.
          </p>
        </div>
      </div>

      <div style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--line)", maxWidth: 760 }}>
        <h2 className="h2" style={{ marginBottom: 12 }}>Про оплату и возврат</h2>
        <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.8, fontSize: 14 }}>
          Если платные функции появятся, итоговая цена и условия будут показаны до оплаты. Проверка суммы и статуса оплаты выполняется на сервере.
          Условия возврата описаны в{" "}
          <Link href="/legal/refund" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>политике возврата средств</Link>.
        </p>
      </div>
    </div>
  );
}
