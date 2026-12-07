import "server-only";
import { dbQuery } from "./db";
import { getRequestIpHash, normalizeEmail } from "./auth";

const WINDOW_MINUTES = 15;
const MAX_ATTEMPTS_PER_IP_EMAIL = 8;
const MAX_ATTEMPTS_PER_IP = 30;

export async function recordLoginAttempt(email: string, success: boolean): Promise<void> {
  const ipHash = await getRequestIpHash();
  const emailNormalized = normalizeEmail(email);
  await dbQuery(
    `INSERT INTO login_attempts (email_normalized, ip_hash, success) VALUES ($1, $2, $3)`,
    [emailNormalized, ipHash, success],
  );
}

export async function checkLoginRateLimit(email: string): Promise<{ ok: boolean; retryAfterMinutes?: number }> {
  const ipHash = await getRequestIpHash();
  const emailNormalized = normalizeEmail(email);

  const [byPair, byIp] = await Promise.all([
    dbQuery<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM login_attempts
       WHERE email_normalized = $1 AND ip_hash = $2 AND success = FALSE
         AND created_at > NOW() - make_interval(mins => $3::int)`,
      [emailNormalized, ipHash, WINDOW_MINUTES],
    ),
    dbQuery<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM login_attempts
       WHERE ip_hash = $1 AND success = FALSE
         AND created_at > NOW() - make_interval(mins => $2::int)`,
      [ipHash, WINDOW_MINUTES],
    ),
  ]);

  const pairCount = Number(byPair.rows[0]?.count || 0);
  const ipCount = Number(byIp.rows[0]?.count || 0);
  if (pairCount >= MAX_ATTEMPTS_PER_IP_EMAIL || ipCount >= MAX_ATTEMPTS_PER_IP) {
    return { ok: false, retryAfterMinutes: WINDOW_MINUTES };
  }
  return { ok: true };
}

export async function cleanupOldLoginAttempts(): Promise<void> {
  // Best-effort cleanup; can be called occasionally.
  await dbQuery(`DELETE FROM login_attempts WHERE created_at < NOW() - INTERVAL '2 days'`);
}
