"use client";

import { useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import {
  createTrackAction,
  lookupRobloxAssetAction,
  type AdminTrackState,
} from "@/app/actions/tracks";
import { GENRES } from "@/lib/track-shared";

const initial: AdminTrackState = { ok: false, message: "" };

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Сохраняем..." : "Сохранить трек"}</button>;
}

const genreOptions = GENRES.filter((g) => g !== "all");

export function AdminTrackForm({ csrfToken }: { csrfToken: string }) {
  const [state, action] = useFormState(createTrackAction, initial);
  const [csrf] = useState(() => csrfToken || readCookie("rbm_csrf"));

  const [robloxId, setRobloxId] = useState("");
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");
  const [lookupNote, setLookupNote] = useState("");
  const [lookupOk, setLookupOk] = useState(false);
  const [lookupPending, startLookup] = useTransition();

  const onLookup = () => {
    startLookup(async () => {
      const res = await lookupRobloxAssetAction(robloxId);
      setLookupOk(res.ok);
      setLookupNote(res.message);
      if (res.ok && res.data) {
        setTitle(res.data.name);
        if (res.data.creator) setArtist(res.data.creator);
        if (res.data.durationSeconds) setDuration(String(res.data.durationSeconds));
        if (res.data.description) setDescription(res.data.description.slice(0, 500));
      }
    });
  };

  return (
    <form action={action} style={{ display: "grid", gap: 20, maxWidth: 760 }}>
      <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />
      {state.message ? (
        <div className={`status-note ${state.ok ? "status-success" : "status-error"}`} role="status">
          {state.message}
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div>
          <label className="field-label" htmlFor="robloxId">Roblox ID *</label>
          <input
            id="robloxId"
            name="robloxId"
            className="input"
            required
            inputMode="numeric"
            pattern="\d+"
            placeholder="1843529634"
            value={robloxId}
            onChange={(e) => setRobloxId(e.target.value.replace(/\D/g, ""))}
          />
          <p className="field-hint">Только цифры.</p>
        </div>
        <div>
          <label className="field-label" htmlFor="genre">Жанр *</label>
          <select id="genre" name="genre" className="select" defaultValue="electronic">
            {genreOptions.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn btn-secondary" onClick={onLookup} disabled={lookupPending || !robloxId}>
          {lookupPending ? "Запрашиваем Roblox..." : "Подтянуть данные из Roblox"}
        </button>
        {lookupNote ? (
          <span style={{ fontSize: 13, color: lookupOk ? "var(--accent-ink)" : "#f0a59b" }}>{lookupNote}</span>
        ) : null}
      </div>

      <div>
        <label className="field-label" htmlFor="title">Название *</label>
        <input
          id="title"
          name="title"
          className="input"
          required
          maxLength={120}
          placeholder="Название трека"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div>
          <label className="field-label" htmlFor="artist">Автор / источник</label>
          <input
            id="artist"
            name="artist"
            className="input"
            maxLength={80}
            placeholder="Например: Community pick"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="durationSeconds">Длительность (сек)</label>
          <input
            id="durationSeconds"
            name="durationSeconds"
            className="input"
            inputMode="numeric"
            placeholder="142"
            value={duration}
            onChange={(e) => setDuration(e.target.value.replace(/\D/g, ""))}
          />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="previewUrl">URL превью (https)</label>
        <input id="previewUrl" name="previewUrl" className="input" placeholder="https://..." />
        <p className="field-hint">Необязательно. Если указать, на сайте появится кнопка прослушивания.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="description">Описание</label>
        <textarea
          id="description"
          name="description"
          className="input"
          maxLength={500}
          rows={4}
          placeholder="Короткое описание (где использовать, настроение)"
          style={{ minHeight: 110, paddingTop: 12, paddingBottom: 12 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <Submit />
      </div>
    </form>
  );
}
