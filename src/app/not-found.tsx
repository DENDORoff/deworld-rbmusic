import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 640 }}>
        <span className="eyebrow">404</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Страница не найдена</h1>
        <p className="lead" style={{ marginBottom: 24 }}>
          Ссылка могла устареть или в адресе есть ошибка. Перейдите в каталог, чтобы найти нужный трек.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/catalog" className="btn btn-primary">Открыть каталог</Link>
          <Link href="/" className="btn btn-secondary">На главную</Link>
        </div>
      </div>
    </div>
  );
}
