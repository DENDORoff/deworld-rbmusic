export const GENRES = [
  "all",
  "electronic",
  "lofi",
  "ambient",
  "synthwave",
  "acoustic",
  "rock",
  "pop",
  "hiphop",
  "jazz",
  "classical",
  "other",
] as const;

export type Genre = (typeof GENRES)[number];

export type Track = {
  id: string;
  robloxId: string;
  title: string;
  artist: string;
  genre: string;
  durationSeconds: number | null;
  previewUrl: string | null;
  coverUrl: string | null;
  description: string;
  createdAt: string;
  likesCount: number;
  likedByMe: boolean;
  favoritedByMe: boolean;
};

export type TrackSort = "new" | "popular" | "title";

export function formatDuration(seconds: number | null): string {
  if (seconds == null || seconds < 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
