import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика возврата средств",
  description: "Условия возврата средств для платных функций DEWORLD ROBLOX MUSIC.",
  alternates: { canonical: "/legal/refund" },
};

export default function RefundPage() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 820 }}>
        <span className="eyebrow">Документ</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Политика возврата средств</h1>
        <p className="lead">Платные функции DEWORLD ROBLOX MUSIC сейчас не активны. Эта страница фиксирует базовые правила на момент их запуска.</p>
        <div style={{ marginTop: 40, display: "grid", gap: 24, fontSize: 15, lineHeight: 1.85, color: "var(--muted)" }}>
          <p style={{ margin: 0 }}>На текущий момент DEWORLD ROBLOX MUSIC не принимает оплату. Если платные тарифы будут запущены:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>цена, период и состав тарифа будут показаны до оплаты;</li>
            <li>итоговая сумма пересчитывается и проверяется на сервере;</li>
            <li>подтверждение оплаты также проверяется на сервере;</li>
            <li>условия возврата будут опубликованы до начала приёма платежей;</li>
            <li>запрос на возврат можно будет направить на <a href="mailto:support@de-world.net" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>support@de-world.net</a> с указанием email аккаунта и деталей платежа.</li>
          </ul>
          <p style={{ margin: 0 }}>Скрытые комиссии не применяются.</p>
        </div>
      </div>
    </div>
  );
}
