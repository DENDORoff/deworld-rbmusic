import Link from "next/link";
import { TrackRow } from "./track-row";
import { listTracks } from "@/lib/tracks";
import { GENRES, type TrackSort } from "@/lib/track-shared";
import { getCurrentUser, getCsrfTokenForCurrentSession } from "@/lib/auth";

const SORT_OPTIONS: { value: TrackSort; label: string }[] = [
  { value: "new", label: "РЎРЅР°С‡Р°Р»Р° РЅРѕРІС‹Рµ" },
  { value: "popular", label: "РџРѕ Р»Р°Р№РєР°Рј" },
  { value: "title", label: "РџРѕ РЅР°Р·РІР°РЅРёСЋ" },
];

const GENRE_LABELS: Record<string, string> = {
  all: "Р’СЃРµ Р¶Р°РЅСЂС‹",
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
  other: "Р”СЂСѓРіРѕРµ",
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
    error = "РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ РєР°С‚Р°Р»РѕРі. РџСЂРѕРІРµСЂСЊС‚Рµ РїРѕРґРєР»СЋС‡РµРЅРёРµ Рє Р±Р°Р·Рµ РґР°РЅРЅС‹С… Рё РїРµСЂРµРјРµРЅРЅС‹Рµ РѕРєСЂСѓР¶РµРЅРёСЏ.";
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
          <span className="eyebrow">РљР°С‚Р°Р»РѕРі Roblox РјСѓР·С‹РєРё</span>
          <h1 className="h1" style={{ maxWidth: 860 }}>{title}</h1>
          <p className="lead">{description}</p>
        </div>

        <form method="get" action={basePath} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 0.7fr) minmax(0, 0.7fr) auto", gap: 12, alignItems: "end" }} className="catalog-filters">
          <div>
            <label className="field-label" htmlFor="q">РџРѕРёСЃРє РїРѕ РЅР°Р·РІР°РЅРёСЋ, Р°РІС‚РѕСЂСѓ РёР»Рё ID</label>
            <input id="q" name="q" className="input" defaultValue={q} placeholder="РќР°РїСЂРёРјРµСЂ: lofi РёР»Рё 1843529634" maxLength={80} />
          </div>
          <div>
            <label className="field-label" htmlFor="genre">Р–Р°РЅСЂ</label>
            <select id="genre" name="genre" className="select" defaultValue={genre}>
              {GENRES.map((g) => (
                <option key={g} value={g}>{GENRE_LABELS[g] || g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="sort">РЎРѕСЂС‚РёСЂРѕРІРєР°</label>
            <select id="sort" name="sort" className="select" defaultValue={sort}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary">РџРѕРєР°Р·Р°С‚СЊ</button>
            {(q || genre !== "all" || sort !== "new") && (
              <Link href={basePath} className="btn btn-secondary">РЎР±СЂРѕСЃРёС‚СЊ</Link>
            )}
          </div>
        </form>
      </div>

      {error ? (
        <div className="status-note status-error" role="alert">
          <strong style={{ display: "block", marginBottom: 6 }}>РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ РґР°РЅРЅС‹Рµ</strong>
          {error}
        </div>
      ) : result && result.items.length === 0 ? (
        <div className="surface" style={{ padding: 32 }}>
          <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>РќРёС‡РµРіРѕ РЅРµ РЅР°Р№РґРµРЅРѕ</div>
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.75, maxWidth: 640 }}>
            {favoritesOnly
              ? "Р’ РёР·Р±СЂР°РЅРЅРѕРј РїРѕРєР° РїСѓСЃС‚Рѕ. РћС‚РєСЂРѕР№С‚Рµ РєР°С‚Р°Р»РѕРі Рё РЅР°Р¶РјРёС‚Рµ В«РЎРѕС…СЂР°РЅРёС‚СЊВ» РЅР° С‚СЂРµРєР°С…, РєРѕС‚РѕСЂС‹Рµ С…РѕС‚РёС‚Рµ РґРµСЂР¶Р°С‚СЊ РїРѕРґ СЂСѓРєРѕР№."
              : "РџРѕ РІС‹Р±СЂР°РЅРЅС‹Рј С„РёР»СЊС‚СЂР°Рј С‚СЂРµРєРѕРІ РЅРµС‚. РџРѕРїСЂРѕР±СѓР№С‚Рµ РґСЂСѓРіРѕР№ Р¶Р°РЅСЂ, СѓР±РµСЂРёС‚Рµ РїРѕРёСЃРє РёР»Рё СЃР±СЂРѕСЃСЊС‚Рµ С„РёР»СЊС‚СЂС‹."}
          </p>
          <div style={{ marginTop: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href={basePath} className="btn btn-primary">РЎР±СЂРѕСЃРёС‚СЊ С„РёР»СЊС‚СЂС‹</Link>
            {favoritesOnly && <Link href="/catalog" className="btn btn-secondary">РџРµСЂРµР№С‚Рё РІ РєР°С‚Р°Р»РѕРі</Link>}
          </div>
        </div>
      ) : result ? (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline", marginBottom: 8, flexWrap: "wrap" }}>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>
              РќР°Р№РґРµРЅРѕ С‚СЂРµРєРѕРІ: <span style={{ color: "var(--ink)", fontWeight: 500 }}>{result.total}</span>
            </div>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>
              РЎС‚СЂР°РЅРёС†Р° {result.page} РёР· {result.totalPages}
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
            <nav aria-label="РџР°РіРёРЅР°С†РёСЏ" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 32, flexWrap: "wrap" }}>
              {result.page > 1 ? (
                <Link className="btn btn-secondary" href={buildHref(basePath, { q, genre, sort, page: String(result.page - 1) })}>
                  РќР°Р·Р°Рґ
                </Link>
              ) : (
                <span className="btn btn-secondary" aria-disabled="true" style={{ opacity: 0.45, pointerEvents: "none" }}>РќР°Р·Р°Рґ</span>
              )}
              <span style={{ fontSize: 14, color: "var(--muted)", minWidth: 90, textAlign: "center" }}>
                {result.page} / {result.totalPages}
              </span>
              {result.page < result.totalPages ? (
                <Link className="btn btn-secondary" href={buildHref(basePath, { q, genre, sort, page: String(result.page + 1) })}>
                  Р’РїРµСЂС‘Рґ
                </Link>
              ) : (
                <span className="btn btn-secondary" aria-disabled="true" style={{ opacity: 0.45, pointerEvents: "none" }}>Р’РїРµСЂС‘Рґ</span>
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

