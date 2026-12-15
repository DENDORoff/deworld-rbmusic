export const FREE_DAILY_LIMIT = 10;
export const PRO_DAILY_LIMIT = 500;
export const PRO_BULK_MAX = 100;

const idRe = /\d{3,32}/;

/** Accepts numbered lines ("1. 12345"), plain IDs and mixed text. */
export function parseRobloxIds(raw: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const rawLine of String(raw || "").split(/\r?\n/)) {
    // Drop list markers like "12. ", "12) ", "12 - " so numbering never wins over the ID.
    const line = rawLine.replace(/^\s*\d+\s*[.)\-:]\s*/, "");
    const m = line.match(idRe);
    if (!m) continue;
    const id = m[0];
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}
