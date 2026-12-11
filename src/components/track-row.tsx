"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { toggleFavoriteAction, toggleLikeAction } from "@/app/actions/tracks";
import type { Track } from "@/lib/track-shared";
import { formatDuration } from "@/lib/track-shared";

type Props = {
  track: Track;
  csrfToken: string | null;
  isLoggedIn: boolean;
  backPath: string;
};

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

export function TrackRow({ track, csrfToken, isLoggedIn, backPath }: Props) {
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [pending, startTransition] = useTransition();
  const [csrf] = useState(() => (csrfToken ?? "") || readCookie("rbm_csrf"));

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(track.robloxId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = track.robloxId;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const onTogglePlay = async () => {
    setPlayError(null);
    if (!track.previewUrl) {
      setPlayError("У этого трека нет превью. Скопируйте ID и вставьте его в Roblox.");
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(track.previewUrl);
      audioRef.current.preload = "none";
      audioRef.current.addEventListener("ended", () => setPlaying(false));
      audioRef.current.addEventListener("error", () => {
        setPlaying(false);
        setPlayError("Превью не загрузилось. Попробуйте позже или используйте ID.");
      });
    }
    const audio = audioRef.current;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      // Pause other audios
      document.querySelectorAll("audio[data-rbm-audio='1']").forEach((el) => {
        const a = el as HTMLAudioElement;
        if (a !== audio) a.pause();
      });
      audio.setAttribute("data-rbm-audio", "1");
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setPlayError("Браузер не смог воспроизвести превью.");
    }
  };

  const likeAction = (formData: FormData) => {
    startTransition(async () => {
      await toggleLikeAction(formData);
    });
  };
  const favAction = (formData: FormData) => {
    startTransition(async () => {
      await toggleFavoriteAction(formData);
    });
  };

  return (
    <article
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 0.8fr) auto",
        gap: 24,
        paddingTop: 20,
        paddingBottom: 20,
        borderBottom: "1px solid var(--line)",
        alignItems: "start",
      }}
      className="track-row"
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <Link href={`/track/${track.id}`} style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em", color: "var(--ink)" }}>
            {track.title}
          </Link>
          <span className="pill">{track.genre}</span>
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 16, flexWrap: "wrap", color: "var(--muted)", fontSize: 14 }}>
          <span>{track.artist || "Автор не указан"}</span>
          <span style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: 13 }}>ID: {track.robloxId}</span>
          <span>{formatDuration(track.durationSeconds)}</span>
        </div>
        {track.description ? (
          <p style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 14, lineHeight: 1.7, maxWidth: 720 }}>
            {track.description}
          </p>
        ) : null}
        {playError ? <p className="field-error" role="status" style={{ marginBottom: 0 }}>{playError}</p> : null}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-secondary" onClick={onTogglePlay} aria-pressed={playing} aria-label={playing ? `Пауза: ${track.title}` : `Слушать превью: ${track.title}`}>
          {playing ? "Пауза" : "Слушать"}
        </button>
        <button type="button" className="btn btn-primary" onClick={onCopy} aria-label={`Скопировать Roblox ID для ${track.title}`}>
          {copied ? "ID скопирован" : "Копировать ID"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end", flexWrap: "wrap", minWidth: 160 }}>
        {isLoggedIn ? (
          <form action={likeAction}>
            <input type="hidden" name="trackId" value={track.id} />
            <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />
            <input type="hidden" name="back" value={backPath} />
            <button
              type="submit"
              className="btn btn-ghost"
              disabled={!csrf || pending}
              aria-label={track.likedByMe ? "Убрать лайк" : "Поставить лайк"}
              title={track.likedByMe ? "Убрать лайк" : "Поставить лайк"}
              style={{ minHeight: 40, color: track.likedByMe ? "var(--accent)" : "var(--muted)" }}
            >
              <span aria-hidden="true">♥</span>
              <span>{track.likesCount}</span>
            </button>
          </form>
        ) : (
          <Link href={`/login?next=${encodeURIComponent(backPath)}`} className="btn btn-ghost" style={{ minHeight: 40 }}>
            <span aria-hidden="true">♥</span>
            <span>{track.likesCount}</span>
          </Link>
        )}

        {isLoggedIn ? (
          <form action={favAction}>
            <input type="hidden" name="trackId" value={track.id} />
            <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />
            <input type="hidden" name="back" value={backPath} />
            <button
              type="submit"
              className="btn btn-ghost"
              disabled={!csrf || pending}
              aria-label={track.favoritedByMe ? "Убрать из избранного" : "В избранное"}
              title={track.favoritedByMe ? "Убрать из избранного" : "Сохранить в избранное"}
              style={{ minHeight: 40, color: track.favoritedByMe ? "var(--accent)" : "var(--muted)" }}
            >
              <span aria-hidden="true">{track.favoritedByMe ? "в…" : "в†"}</span>
              <span>{track.favoritedByMe ? "Сохранено" : "Сохранить"}</span>
            </button>
          </form>
        ) : (
          <Link href={`/login?next=${encodeURIComponent(backPath)}`} className="btn btn-ghost" style={{ minHeight: 40 }}>
            <span aria-hidden="true">в†</span>
            <span>Сохранить</span>
          </Link>
        )}
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .track-row {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
      `}</style>
    </article>
  );
}


