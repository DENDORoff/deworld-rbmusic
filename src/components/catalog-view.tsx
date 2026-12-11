import Link from "next/link";
import { TrackRow } from "./track-row";
import { listTracks } from "@/lib/tracks";
import { GENRES, type TrackSort } from "@/lib/track-shared";
import { getCurrentUser, getCsrfTokenForCurrentSession } from "@/lib/auth";

const SORT_OPTIONS: { value: TrackSort; label: string }[] = [
  { value: "new", label: "Сначала новые" },
  { value: "popular", label: "По лайкам" },
  { value: "title", label: "По названию" },
];

const GENRE_LABELS: Record<string, string> = {
  all: "Все жанры",
  electronic: "Electronic",
  lofi: "Lo-fi",
  ambient: "Ambient",
  synthwave: "Synthwave",
  acoustic: "Acoustic",
  rock: "Rock",
  pop: "Pop",
  hiphop: "Hip-hop",
  jazz: "Jazz",
  classical: "Classical",
  other: "Другое",
};

function buildHref(basePath: string, params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && v !== "" && !(k === "page" && v === "1") && !(k === "genre" && v === "all") && !(k === "sort" && v === "new")) {
      sp.set(k, v);
    }
  }
  const q = sp.toString();
  return q ? `${basePath}?${q}` : basePath;
}

export async function CatalogView({
  searchParams,
  basePath = "/catalog",
  favoritesOnly = false,
  title,
  description,
}: {
  searchParams: Record<string, string | string[] | undefined>;
  basePath?: string;
  favoritesOnly?: boolean;
  title: string;
  description: string;
}) {
  const user = await getCurrentUser();
  const csrfToken = await getCsrfTokenForCurrentSession();

  const q = typeof searchParams.q === "string" ? searchParams.q : "";
  const genre = typeof searchParams.genre === "string" ? searchParams.genre : "all";
  const sortRaw = typeof searchParams.sort === "string" ? searchParams.sort : "new";
  const sort: TrackSort = sortRaw === "popular" || sortRaw === "title" ? sortRaw : "new";
  const page = typeof searchParams.page === "string" ? Number(searchParams.page) || 1 : 1;

  let result: Awaited<ReturnType<typeof listTracks>> | null = null;
  let error: string | null = null;
  try {
    result = await listTracks({ q, genre, sort, page, pageSize: 12, userId: user?.id ?? null, favoritesOnly });
  } catch {
    error = "Не удалось загрузить каталог. Проверьте подключение к базе данных и переменные окружения.";
  }

  const backPath = (() => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (genre && genre !== "all") sp.set("genre", genre);
    if (sort !== "new") sp.set("sort", sort);
    if (page > 1) sp.set("page", String(page));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  })();

  return (
    <div className="container-shell section-space">
      <div style={{ display: "grid", gap: 24, marginBottom: 40 }}>
        <div style={{ display: "grid", gap: 16 }}>
          <span className="eyebrow">Каталог Roblox музыки</span>
          <h1 className="h1" style={{ maxWidth: 860 }}>{title}</h1>
          <p className="lead">{description}</p>
        </div>

        <form method="get" action={basePath} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 0.7fr) minmax(0, 0.7fr) auto", gap: 12, alignItems: "end" }} className="catalog-filters">
          <div>
            <label className="field-label" htmlFor="q">Поиск по названию, автору или ID</label>
            <input id="q" name="q" className="input" defaultValue={q} placeholder="Например: lofi или 1843529634" maxLength={80} />
          </div>
          <div>
            <label className="field-label" htmlFor="genre">Жанр</label>
            <select id="genre" name="genre" className="select" defaultValue={genre}>
              {GENRES.map((g) => (
                <option key={g} value={g}>{GENRE_LABELS[g] || g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="sort">Сортировка</label>
            <select id="sort" name="sort" className="select" defaultValue={sort}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary">Показать</button>
            {(q || genre !== "all" || sort !== "new") && (
              <Link href={basePath} className="btn btn-secondary">Сбросить</Link>
            )}
          </div>
        </form>
      </div>

      {error ? (
        <div className="status-note status-error" role="alert">
          <strong style={{ display: "block", marginBottom: 6 }}>Не удалось загрузить данные</strong>
          {error}
        </div>
      ) : result && result.items.length === 0 ? (
        <div className="surface" style={{ padding: 32 }}>
          <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Ничего не найдено</div>
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, maxWidth: 640 }}>
            {favoritesOnly
              ? "В избранном пока пусто. Откройте каталог и нажмите «Сохранить» на треках, которые хотите держать под рукой."
              : "По выбранным фильтрам треков нет. Попробуйте другой жанр, уберите поиск или сбросьте фильтры."}
          </p>
          <div style={{ marginTop: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href={basePath} className="btn btn-primary">Сбросить фильтры</Link>
            {favoritesOnly && <Link href="/catalog" className="btn btn-secondary">Перейти в каталог</Link>}
          </div>
        </div>
      ) : result ? (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline", marginBottom: 8, flexWrap: "wrap" }}>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>
              Найдено треков: <span style={{ color: "var(--ink)", fontWeight: 500 }}>{result.total}</span>
            </div>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>
              Страница {result.page} из {result.totalPages}
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--line)" }}>
            {result.items.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                csrfToken={csrfToken}
                isLoggedIn={Boolean(user)}
                backPath={backPath}
              />
            ))}
          </div>

          {result.totalPages > 1 && (
            <nav aria-label="Пагинация" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 32, flexWrap: "wrap" }}>
              {result.page > 1 ? (
                <Link className="btn btn-secondary" href={buildHref(basePath, { q, genre, sort, page: String(result.page - 1) })}>
                  Назад
                </Link>
              ) : (
                <span className="btn btn-secondary" aria-disabled="true" style={{ opacity: 0.45, pointerEvents: "none" }}>Назад</span>
              )}
              <span style={{ fontSize: 14, color: "var(--muted)", minWidth: 90, textAlign: "center" }}>
                {result.page} / {result.totalPages}
              </span>
              {result.page < result.totalPages ? (
                <Link className="btn btn-secondary" href={buildHref(basePath, { q, genre, sort, page: String(result.page + 1) })}>
                  Вперёд
                </Link>
              ) : (
                <span className="btn btn-secondary" aria-disabled="true" style={{ opacity: 0.45, pointerEvents: "none" }}>Вперёд</span>
              )}
            </nav>
          )}
        </>
      ) : null}

      <style>{`
        @media (max-width: 900px) {
          .catalog-filters {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

