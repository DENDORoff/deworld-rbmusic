import "server-only";

export type RobloxAsset = {
  id: string;
  name: string;
  creator: string;
  description: string;
  durationSeconds: number | null;
  assetTypeId: number;
};

export type RobloxLookupResult =
  | { ok: true; asset: RobloxAsset; isAudio: boolean }
  | { ok: false; message: string };

const ID_RE = /^\d{1,32}$/;

/**
 * Public Roblox asset metadata (name, creator, description, duration).
 * The audio catalog search itself is not public; only per-ID details are.
 */
export async function lookupRobloxAsset(robloxId: string): Promise<RobloxLookupResult> {
  const id = String(robloxId || "").trim();
  if (!ID_RE.test(id)) return { ok: false, message: "Roblox ID должен состоять только из цифр." };

  try {
    const res = await fetch(`https://economy.roblox.com/v2/assets/${id}/details`, {
      headers: { accept: "application/json", "user-agent": "DEWORLD-ROBLOX-MUSIC/1.0" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (res.status === 404) return { ok: false, message: `Ассет ${id} не найден в Roblox.` };
    if (!res.ok) return { ok: false, message: `Roblox ответил статусом ${res.status}.` };

    const json = (await res.json()) as {
      Name?: string;
      Description?: string;
      AssetTypeId?: number;
      Creator?: { Name?: string };
    };
    const name = String(json.Name || "").trim();
    if (!name) return { ok: false, message: "Roblox не вернул название для этого ID." };

    const description = String(json.Description || "").trim();
    const m = description.match(/Duration:\s*(\d+)\s*seconds/i);
    const assetTypeId = Number(json.AssetTypeId || 0);
    return {
      ok: true,
      isAudio: assetTypeId === 3,
      asset: {
        id,
        name,
        creator: String(json.Creator?.Name || "").trim(),
        description,
        durationSeconds: m ? Number(m[1]) : null,
        assetTypeId,
      },
    };
  } catch {
    return { ok: false, message: "Не удалось получить данные из Roblox. Попробуйте позже." };
  }
}

/** Runs async work over items with a bounded number of parallel workers. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}
