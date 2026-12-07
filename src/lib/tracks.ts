import "server-only";
import { dbOne, dbQuery } from "./db";
import type { Track, TrackSort } from "./track-shared";
export { GENRES, formatDuration } from "./track-shared";
export type { Track, TrackSort, Genre } from "./track-shared";
export type TracksQuery = {
  q?: string;
  genre?: string;
  sort?: TrackSort;
  page?: number;
  pageSize?: number;
  userId?: string | null;
  favoritesOnly?: boolean;
};

export type TracksResult = {
  items: Track[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export async function listTracks(params: TracksQuery): Promise<TracksResult> {
  const pageSize = clamp(params.pageSize ?? 12, 1, 24);
  const page = clamp(params.page ?? 1, 1, 10_000);
  const offset = (page - 1) * pageSize;
  const q = (params.q || "").trim().slice(0, 80);
  const genre = (params.genre || "all").trim().toLowerCase();
  const sort: TrackSort = params.sort === "popular" || params.sort === "title" ? params.sort : "new";
  const userId = params.userId || null;
  const favoritesOnly = Boolean(params.favoritesOnly && userId);

  const where: string[] = ["t.is_published = TRUE"];
  const values: unknown[] = [];
  const push = (v: unknown) => {
    values.push(v);
    return `$${values.length}`;
  };

  if (q) {
    const p = push(`%${q}%`);
    where.push(`(t.title ILIKE ${p} OR t.artist ILIKE ${p} OR t.roblox_id ILIKE ${p})`);
  }
  if (genre && genre !== "all") {
    const p = push(genre);
    where.push(`t.genre = ${p}`);
  }
  if (favoritesOnly) {
    const p = push(userId);
    where.push(`EXISTS (SELECT 1 FROM track_favorites f WHERE f.track_id = t.id AND f.user_id = ${p})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orderSql =
    sort === "popular"
      ? "ORDER BY likes_count DESC, t.created_at DESC"
      : sort === "title"
        ? "ORDER BY t.title ASC, t.created_at DESC"
        : "ORDER BY t.created_at DESC";

  const userParam = push(userId); // can be null
  const limitParam = push(pageSize);
  const offsetParam = push(offset);

  const countSql = `
    SELECT COUNT(*)::int AS total
    FROM tracks t
    ${whereSql}
  `;
  const listSql = `
    SELECT
      t.id,
      t.roblox_id,
      t.title,
      t.artist,
      t.genre,
      t.duration_seconds,
      t.preview_url,
      t.cover_url,
      t.description,
      t.created_at,
      COALESCE(l.likes_count, 0)::int AS likes_count,
      EXISTS (
        SELECT 1 FROM track_likes tl WHERE tl.track_id = t.id AND tl.user_id = ${userParam}::uuid
      ) AS liked_by_me,
      EXISTS (
        SELECT 1 FROM track_favorites tf WHERE tf.track_id = t.id AND tf.user_id = ${userParam}::uuid
      ) AS favorited_by_me
    FROM tracks t
    LEFT JOIN (
      SELECT track_id, COUNT(*)::int AS likes_count
      FROM track_likes
      GROUP BY track_id
    ) l ON l.track_id = t.id
    ${whereSql}
    ${orderSql}
    LIMIT ${limitParam} OFFSET ${offsetParam}
  `;

  // count query uses same where values in same positions except user/limit/offset appended after.
  // So build count separately with its own params.
  const countValues = values.slice(0, values.length - 3); // remove userParam, limit, offset
  const [countRes, listRes] = await Promise.all([
    dbQuery<{ total: number }>(countSql, countValues),
    dbQuery<{
      id: string;
      roblox_id: string;
      title: string;
      artist: string;
      genre: string;
      duration_seconds: number | null;
      preview_url: string | null;
      cover_url: string | null;
      description: string;
      created_at: Date;
      likes_count: number;
      liked_by_me: boolean;
      favorited_by_me: boolean;
    }>(listSql, values),
  ]);

  const total = countRes.rows[0]?.total ?? 0;
  return {
    items: listRes.rows.map((r: { id: string; roblox_id: string; title: string; artist: string; genre: string; duration_seconds: number | null; preview_url: string | null; cover_url: string | null; description: string; created_at: Date; likes_count: number; liked_by_me: boolean; favorited_by_me: boolean; }) => ({
      id: r.id,
      robloxId: r.roblox_id,
      title: r.title,
      artist: r.artist,
      genre: r.genre,
      durationSeconds: r.duration_seconds,
      previewUrl: r.preview_url,
      coverUrl: r.cover_url,
      description: r.description,
      createdAt: r.created_at.toISOString(),
      likesCount: r.likes_count,
      likedByMe: r.liked_by_me,
      favoritedByMe: r.favorited_by_me,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getTrackById(id: string, userId?: string | null): Promise<Track | null> {
  if (!UUID_RE.test(id)) return null;
  const row = await dbOne<{
    id: string;
    roblox_id: string;
    title: string;
    artist: string;
    genre: string;
    duration_seconds: number | null;
    preview_url: string | null;
    cover_url: string | null;
    description: string;
    created_at: Date;
    likes_count: number;
    liked_by_me: boolean;
    favorited_by_me: boolean;
  }>(
    `SELECT
      t.id, t.roblox_id, t.title, t.artist, t.genre, t.duration_seconds,
      t.preview_url, t.cover_url, t.description, t.created_at,
      COALESCE(l.likes_count, 0)::int AS likes_count,
      EXISTS (SELECT 1 FROM track_likes tl WHERE tl.track_id = t.id AND tl.user_id = $2::uuid) AS liked_by_me,
      EXISTS (SELECT 1 FROM track_favorites tf WHERE tf.track_id = t.id AND tf.user_id = $2::uuid) AS favorited_by_me
     FROM tracks t
     LEFT JOIN (SELECT track_id, COUNT(*)::int AS likes_count FROM track_likes GROUP BY track_id) l ON l.track_id = t.id
     WHERE t.id = $1::uuid AND t.is_published = TRUE
     LIMIT 1`,
    [id, userId || null],
  );
  if (!row) return null;
  return {
    id: row.id,
    robloxId: row.roblox_id,
    title: row.title,
    artist: row.artist,
    genre: row.genre,
    durationSeconds: row.duration_seconds,
    previewUrl: row.preview_url,
    coverUrl: row.cover_url,
    description: row.description,
    createdAt: row.created_at.toISOString(),
    likesCount: row.likes_count,
    likedByMe: row.liked_by_me,
    favoritedByMe: row.favorited_by_me,
  };
}
