import "server-only";
import { dbQuery, dbOne } from "./db";

export type SiteSettings = {
  announcement: string;
  supportEmail: string;
  legalEmail: string;
};

const DEFAULTS: SiteSettings = {
  announcement: "",
  supportEmail: "support@de-world.net",
  legalEmail: "privacy@de-world.net",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const res = await dbQuery<{ key: string; value: string }>(
      `SELECT key, value FROM site_settings WHERE key = ANY($1::text[])`,
      [["announcement", "support_email", "legal_email"]],
    );
    const map = new Map(res.rows.map((r) => [r.key, r.value]));
    return {
      announcement: map.get("announcement") ?? DEFAULTS.announcement,
      supportEmail: map.get("support_email") ?? DEFAULTS.supportEmail,
      legalEmail: map.get("legal_email") ?? DEFAULTS.legalEmail,
    };
  } catch {
    return DEFAULTS;
  }
}

export async function setSiteSetting(key: keyof SiteSettings | "support_email" | "legal_email", value: string): Promise<void> {
  const dbKey = key === "supportEmail" ? "support_email" : key === "legalEmail" ? "legal_email" : key;
  await dbQuery(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [dbKey, value],
  );
}

export async function getSiteSetting(key: string): Promise<string | null> {
  const row = await dbOne<{ value: string }>(`SELECT value FROM site_settings WHERE key = $1 LIMIT 1`, [key]);
  return row?.value ?? null;
}
