"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { submitTrackIdsAction, type SubmitState } from "@/app/actions/submissions";
import { GENRES } from "@/lib/track-shared";

const initial: SubmitState = { ok: false, message: "" };

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

function Submit({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending || disabled}>
      {pending ? "Проверяем ID в Roblox..." : "Отправить на проверку"}
    </button>
  );
}

const genreOptions = GENRES.filter((g) => g !== "all");

export function SubmitForm({
  csrfToken,
  isPro,
  freeLimit,
  proLimit,
  bulkMax,
}: {
  csrfToken: string;
  isPro: boolean;
  freeLimit: number;
  proLimit: number;
  bulkMax: number;
}) {
  const [state, action] = useFormState(submitTrackIdsAction, initial);
  const [csrf] = useState(() => csrfToken || readCookie("rbm_csrf"));
  const [bulk, setBulk] = useState("");
  const [fileName, setFileName] = useState("");

  const onFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setBulk(text.slice(0, 200_000));
    setFileName(file.name);
  };

  return (
    <form action={action} style={{ display: "grid", gap: 20, maxWidth: 760 }}>
      <input type="hidden" name="csrf" value={csrf} suppressHydrationWarning />

      {state.message ? (
        <div className={`status-note ${state.ok ? "status-success" : "status-error"}`} role="status">
          <div>{state.message}</div>
          {state.problems && state.problems.length > 0 ? (
            <ul style={{ margin: "10px 0 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.7 }}>
              {state.problems.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div>
        <label className="field-label" htmlFor="singleId">Roblox ID</label>
        <input id="singleId" name="singleId" className="input" inputMode="numeric" placeholder="Например: 1843529634" maxLength={640} />
        <p className="field-hint">Только цифры. Система проверит, что ассет существует в Roblox и является аудио.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="genre">Жанр</label>
        <select id="genre" name="genre" className="select" defaultValue="other">
          {genreOptions.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <div>
        <label className="field-label" htmlFor="bulkIds">
          Массовая загрузка {isPro ? "" : "(Pro)"}
        </label>
        <textarea
          id="bulkIds"
          name="bulkIds"
          className="input"
          rows={6}
          maxLength={20000}
          disabled={!isPro}
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          placeholder={"1. 1843529634\n2. 9043887091\n3. 9039983630"}
          style={{ minHeight: 140, paddingTop: 12, paddingBottom: 12, opacity: isPro ? 1 : 0.6 }}
        />
        <div style={{ marginTop: 8, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="file"
            accept=".txt,text/plain"
            disabled={!isPro}
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            style={{ fontSize: 13, color: "var(--muted)" }}
          />
          {fileName ? <span style={{ fontSize: 13, color: "var(--muted)" }}>{fileName}</span> : null}
        </div>
        <p className="field-hint">
          {isPro
            ? `Текстовый файл, по одному ID на строку (нумерация «1. » допускается). До ${bulkMax} ID за раз, до ${proLimit} в сутки.`
            : `На бесплатном плане — по одному ID, до ${freeLimit} в сутки. Массовая загрузка из файла доступна в Pro.`}{" "}
          <Link href="/pricing" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>Тарифы</Link>
        </p>
      </div>

      <div>
        <Submit disabled={false} />
      </div>
    </form>
  );
}
