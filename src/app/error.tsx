"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-shell section-space">
      <div style={{ maxWidth: 640 }}>
        <span className="eyebrow">Ошибка</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>Что-то пошло не так</h1>
        <p className="lead" style={{ marginBottom: 24 }}>
          Страница не загрузилась. Попробуйте ещё раз. Если ошибка повторяется, проверьте подключение или напишите в поддержку.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>
            Попробовать снова
          </button>
          <Link href="/" className="btn btn-secondary">На главную</Link>
        </div>
      </div>
    </div>
  );
}
