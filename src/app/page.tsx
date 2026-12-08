import { CatalogView } from "@/components/catalog-view";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const settings = await getSiteSettings().catch(() => ({ announcement: "", supportEmail: "", legalEmail: "" }));
  return (
    <>
      {settings.announcement ? (
        <div className="container-shell" style={{ paddingTop: 24 }}>
          <div className="status-note" style={{ borderColor: "#d7e5dd", background: "#f3f8f5" }}>
            <strong style={{ color: "var(--ink)" }}>Обновление:</strong> <span style={{ color: "var(--muted)" }}>{settings.announcement}</span>
          </div>
        </div>
      ) : null}
      <CatalogView
        searchParams={sp}
        basePath="/"
        title="Находите музыку для Roblox за секунды"
        description="Слушайте превью, копируйте Roblox ID в один клик и собирайте треки по жанрам. В каталоге уже есть готовая подборка — добавляйте свои через админку."
      />
      <section className="container-shell" style={{ paddingBottom: 72 }}>
        <div className="divider" style={{ marginBottom: 32 }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 32 }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8, fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>01</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Найдите трек</div>
            <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14 }}>
              Фильтруйте по жанру или ищите по названию и Roblox ID. Сортировка по лайкам показывает то, что чаще сохраняют.
            </p>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8, fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>02</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Скопируйте ID</div>
            <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14 }}>
              Нажмите «Копировать ID» — номер попадёт в буфер обмена. Вставьте его в Roblox Studio или в настройку Boombox.
            </p>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8, fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>03</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Сохраните в аккаунт</div>
            <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, fontSize: 14 }}>
              Войдите, чтобы ставить лайки и собирать избранное. Подборки сохраняются в вашем аккаунте.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
