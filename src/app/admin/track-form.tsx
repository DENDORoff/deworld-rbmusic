"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { createTrackAction, type AdminTrackState } from "@/app/actions/tracks";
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
          <input id="robloxId" name="robloxId" className="input" required inputMode="numeric" pattern="\d+" placeholder="1843529634" />
          <p className="field-hint">Только цифры.</p>
        </div>
        <div>
          <label className="field-label" htmlFor="genre">Жанр *</label>
          <select id="genre" name="genre" className="select" defaultValue="electronic">
            {genreOptions.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="title">Название *</label>
        <input id="title" name="title" className="input" required maxLength={120} placeholder="Название трека" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div>
          <label className="field-label" htmlFor="artist">Автор / источник</label>
          <input id="artist" name="artist" className="input" maxLength={80} placeholder="Например: Community pick" />
        </div>
        <div>
          <label className="field-label" htmlFor="durationSeconds">Длительность (сек)</label>
          <input id="durationSeconds" name="durationSeconds" className="input" inputMode="numeric" placeholder="142" />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="previewUrl">URL превью (https)</label>
        <input id="previewUrl" name="previewUrl" className="input" placeholder="https://..." />
        <p className="field-hint">Необязательно. Если указать, на сайте появится кнопка прослушивания.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="description">Описание</label>
        <textarea id="description" name="description" className="input" maxLength={500} rows={4} placeholder="Короткое описание (где использовать, настроение)" style={{ minHeight: 110, paddingTop: 12, paddingBottom: 12 }} />
      </div>

      <div>
        <Submit />
      </div>
    </form>
  );
}


