import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTrackById, formatDuration } from "@/lib/tracks";
import { getCurrentUser, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { TrackRow } from "@/components/track-row";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const track = await getTrackById(id, null);
  if (!track) return { title: "Трек не найден" };
  const title = `${track.title} — Roblox ID ${track.robloxId}`;
  const description = `Трек ${track.title} (${track.genre}) для Roblox. Скопируйте ID ${track.robloxId} и используйте его в своём опыте.`;
  const url = `/track/${track.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "music.song",
      url,
      title,
      description,
      siteName: "DEWORLD ROBLOX MUSIC",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function TrackPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const csrfToken = await getCsrfTokenForCurrentSession();
  const track = await getTrackById(id, user?.id ?? null);
  if (!track) notFound();

  return (
    <div className="container-shell section-space">
      <div style={{ marginBottom: 24 }}>
        <Link href="/catalog" style={{ fontSize: 14, color: "var(--muted)" }}>← Назад в каталог</Link>
      </div>
      <div style={{ maxWidth: 900 }}>
        <span className="eyebrow">Roblox music ID</span>
        <h1 className="h1" style={{ marginTop: 16, marginBottom: 16 }}>{track.title}</h1>
        <p className="lead">
          Скопируйте ID и вставьте его в Roblox Studio, Boombox или музыкальную зону в вашем опыте.
        </p>

        <div style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24, paddingTop: 24, paddingBottom: 24, borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Roblox ID</div>
            <div style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: 20, fontWeight: 600 }}>{track.robloxId}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Жанр</div>
            <div style={{ fontSize: 16 }}>{track.genre}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Длительность</div>
            <div style={{ fontSize: 16 }}>{formatDuration(track.durationSeconds)}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Автор</div>
            <div style={{ fontSize: 16 }}>{track.artist || "Не указан"}</div>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <TrackRow track={track} csrfToken={csrfToken} isLoggedIn={Boolean(user)} backPath={`/track/${track.id}`} />
        </div>

        <p style={{ marginTop: 24, fontSize: 13, color: "var(--muted)", lineHeight: 1.75 }}>
          Доступность аудио в Roblox может зависеть от настроек приватности и политики платформы. Если трек не воспроизводится в опыте, проверьте права на использование аудио.
        </p>
      </div>
    </div>
  );
}
