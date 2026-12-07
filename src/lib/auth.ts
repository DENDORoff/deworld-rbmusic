import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { dbOne, dbQuery } from "./db";

export type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
};

const SESSION_COOKIE = "rbm_session";
const CSRF_COOKIE = "rbm_csrf";
const ANON_COOKIE = "rbm_anon";
const SESSION_TTL_DAYS = 14;
const ANON_TTL_HOURS = 2;

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Пароль должен содержать минимум 8 символов.";
  if (password.length > 128) return "Пароль слишком длинный.";
  if (!/[A-Za-zА-Яа-яЁё]/.test(password) || !/\d/.test(password)) {
    return "Пароль должен содержать букву и цифру.";
  }
  return null;
}

export function validateDisplayName(name: string): string | null {
  const v = name.trim();
  if (v.length < 2) return "Имя должно содержать минимум 2 символа.";
  if (v.length > 40) return "Имя слишком длинное (максимум 40 символов).";
  if (!/^[\p{L}\p{N}\s._-]+$/u.test(v)) return "Имя содержит недопустимые символы.";
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function sessionExpiry(): Date {
  const d = new Date();
  d.setDate(d.getDate() + SESSION_TTL_DAYS);
  return d;
}

function anonExpiry(): Date {
  const d = new Date();
  d.setHours(d.getHours() + ANON_TTL_HOURS);
  return d;
}

function baseCookie(name: string, value: string, expires: Date, httpOnly: boolean) {
  return {
    name,
    value,
    httpOnly,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

export function deriveCsrfToken(secret: string): string {
  const pepper = process.env.SESSION_SECRET || "";
  return crypto.createHmac("sha256", pepper).update(`csrf:${secret}`).digest("base64url");
}

async function requestMeta() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "").split(",")[0]?.trim().slice(0, 128) || null;
  const ua = (h.get("user-agent") || "").slice(0, 300) || null;
  return { ipHash: ip ? sha256(ip) : null, ua };
}

export async function ensureAnonCsrfToken(): Promise<string> {
  const jar = await cookies();
  let secret = jar.get(ANON_COOKIE)?.value;
  if (!secret) {
    secret = randomToken(24);
    jar.set(baseCookie(ANON_COOKIE, secret, anonExpiry(), true));
  }
  const csrf = deriveCsrfToken(secret);
  jar.set(baseCookie(CSRF_COOKIE, csrf, anonExpiry(), false));
  return csrf;
}

export async function createSession(userId: string): Promise<void> {
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const expiresAt = sessionExpiry();
  const { ipHash, ua } = await requestMeta();

  await dbQuery(
    `INSERT INTO sessions (user_id, token_hash, expires_at, ip_hash, user_agent)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, tokenHash, expiresAt, ipHash, ua],
  );

  const jar = await cookies();
  jar.set(baseCookie(SESSION_COOKIE, token, expiresAt, true));
  jar.set(baseCookie(CSRF_COOKIE, deriveCsrfToken(token), expiresAt, false));
  // Clear anon cookie
  const expired = new Date(0);
  jar.set(baseCookie(ANON_COOKIE, "", expired, true));
}

export async function deleteCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await dbQuery(`DELETE FROM sessions WHERE token_hash = $1`, [sha256(token)]);
  }
  const expired = new Date(0);
  jar.set(baseCookie(SESSION_COOKIE, "", expired, true));
  jar.set(baseCookie(CSRF_COOKIE, "", expired, false));
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = sha256(token);
  const row = await dbOne<{
    user_id: string;
    email: string;
    display_name: string;
    role: "user" | "admin";
  }>(
    `SELECT s.user_id, u.email, u.display_name, u.role
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );
  if (!row) return null;
  return { id: row.user_id, email: row.email, displayName: row.display_name, role: row.role };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");
  return user;
}

export async function getCsrfTokenForCurrentSession(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) return deriveCsrfToken(token);
  const anon = jar.get(ANON_COOKIE)?.value;
  if (anon) return deriveCsrfToken(anon);
  return null;
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export async function assertCsrf(formToken: string | null | undefined): Promise<void> {
  const jar = await cookies();
  const cookieCsrf = jar.get(CSRF_COOKIE)?.value;
  const sessionToken = jar.get(SESSION_COOKIE)?.value;
  const anonToken = jar.get(ANON_COOKIE)?.value;
  const secret = sessionToken || anonToken;
  if (!secret || !formToken || !cookieCsrf) throw new Error("CSRF validation failed");
  const expected = deriveCsrfToken(secret);
  if (!safeEqual(formToken, expected) || !safeEqual(cookieCsrf, expected)) {
    throw new Error("CSRF validation failed");
  }
}

export async function getRequestIpHash(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "").split(",")[0]?.trim() || "unknown";
  return sha256(ip);
}
