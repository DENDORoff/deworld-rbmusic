"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { dbOne } from "@/lib/db";
import {
  assertCsrf,
  createSession,
  deleteCurrentSession,
  getCurrentUser,
  hashPassword,
  normalizeEmail,
  validateDisplayName,
  validateEmail,
  validatePassword,
  verifyPassword,
} from "@/lib/auth";
import { checkLoginRateLimit, recordLoginAttempt } from "@/lib/rate-limit";

export type ActionState = { ok: boolean; message: string; field?: string };

const registerSchema = z.object({
  name: z.string().trim().min(2).max(40),
  email: z.string().trim().min(3).max(254),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
  csrf: z.string().min(10),
  agree: z.string().optional(),
  website: z.string().optional(), // honeypot
});

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const raw = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      confirmPassword: String(formData.get("confirmPassword") || ""),
      csrf: String(formData.get("csrf") || ""),
      agree: String(formData.get("agree") || ""),
      website: String(formData.get("website") || ""),
    };
    if (raw.website) return { ok: false, message: "РќРµ СѓРґР°Р»РѕСЃСЊ РѕР±СЂР°Р±РѕС‚Р°С‚СЊ С„РѕСЂРјСѓ." };
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, message: "РџСЂРѕРІРµСЂСЊС‚Рµ РєРѕСЂСЂРµРєС‚РЅРѕСЃС‚СЊ РїРѕР»РµР№ С„РѕСЂРјС‹." };
    const data = parsed.data;
    await assertCsrf(data.csrf);

    if (data.agree !== "on") {
      return { ok: false, message: "Р”Р»СЏ СЂРµРіРёСЃС‚СЂР°С†РёРё РЅСѓР¶РЅРѕ СЃРѕРіР»Р°СЃРёРµ РЅР° РѕР±СЂР°Р±РѕС‚РєСѓ РґР°РЅРЅС‹С… Рё РїСЂРёРЅСЏС‚РёРµ СѓСЃР»РѕРІРёР№.", field: "agree" };
    }
    const nameErr = validateDisplayName(data.name);
    if (nameErr) return { ok: false, message: nameErr, field: "name" };
    if (!validateEmail(data.email)) return { ok: false, message: "РЈРєР°Р¶РёС‚Рµ РєРѕСЂСЂРµРєС‚РЅС‹Р№ email.", field: "email" };
    const passErr = validatePassword(data.password);
    if (passErr) return { ok: false, message: passErr, field: "password" };
    if (data.password !== data.confirmPassword) {
      return { ok: false, message: "РџР°СЂРѕР»Рё РЅРµ СЃРѕРІРїР°РґР°СЋС‚.", field: "confirmPassword" };
    }

    const email = normalizeEmail(data.email);
    const existing = await dbOne<{ id: string }>(`SELECT id FROM users WHERE email_normalized = $1 LIMIT 1`, [email]);
    if (existing) {
      return { ok: false, message: "РђРєРєР°СѓРЅС‚ СЃ СЌС‚РёРј email СѓР¶Рµ СЃСѓС‰РµСЃС‚РІСѓРµС‚. РџРѕРїСЂРѕР±СѓР№С‚Рµ РІРѕР№С‚Рё.", field: "email" };
    }

    const passwordHash = await hashPassword(data.password);
    const created = await dbOne<{ id: string }>(
      `INSERT INTO users (email, email_normalized, password_hash, display_name, role)
       VALUES ($1, $2, $3, $4, 'user')
       RETURNING id`,
      [email, email, passwordHash, data.name.trim()],
    );
    if (!created) return { ok: false, message: "РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕР·РґР°С‚СЊ Р°РєРєР°СѓРЅС‚. РџРѕРїСЂРѕР±СѓР№С‚Рµ РїРѕР·Р¶Рµ." };

    await createSession(created.id);
  } catch {
    return { ok: false, message: "РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РІРµСЂС€РёС‚СЊ СЂРµРіРёСЃС‚СЂР°С†РёСЋ. РџРѕРїСЂРѕР±СѓР№С‚Рµ РїРѕР·Р¶Рµ." };
  }
  redirect("/account?welcome=1");
}

const loginSchema = z.object({
  email: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(128),
  csrf: z.string().min(10),
  next: z.string().optional(),
  website: z.string().optional(),
});

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let nextPath = "/account";
  try {
    const raw = {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      csrf: String(formData.get("csrf") || ""),
      next: String(formData.get("next") || ""),
      website: String(formData.get("website") || ""),
    };
    if (raw.website) return { ok: false, message: "РќРµ СѓРґР°Р»РѕСЃСЊ РѕР±СЂР°Р±РѕС‚Р°С‚СЊ С„РѕСЂРјСѓ." };
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, message: "РџСЂРѕРІРµСЂСЊС‚Рµ email Рё РїР°СЂРѕР»СЊ." };
    const data = parsed.data;
    await assertCsrf(data.csrf);

    const safeNext = data.next && data.next.startsWith("/") && !data.next.startsWith("//") ? data.next : "/account";
    nextPath = safeNext;

    if (!validateEmail(data.email)) return { ok: false, message: "РЈРєР°Р¶РёС‚Рµ РєРѕСЂСЂРµРєС‚РЅС‹Р№ email.", field: "email" };

    const rate = await checkLoginRateLimit(data.email);
    if (!rate.ok) {
      return { ok: false, message: `РЎР»РёС€РєРѕРј РјРЅРѕРіРѕ РїРѕРїС‹С‚РѕРє РІС…РѕРґР°. РџРѕРїСЂРѕР±СѓР№С‚Рµ СЃРЅРѕРІР° С‡РµСЂРµР· ${rate.retryAfterMinutes} РјРёРЅСѓС‚.` };
    }

    const email = normalizeEmail(data.email);
    const user = await dbOne<{ id: string; password_hash: string }>(
      `SELECT id, password_hash FROM users WHERE email_normalized = $1 LIMIT 1`,
      [email],
    );

    const valid = user ? await verifyPassword(data.password, user.password_hash) : false;
    await recordLoginAttempt(email, valid);

    if (!user || !valid) {
      return { ok: false, message: "РќРµРІРµСЂРЅС‹Р№ email РёР»Рё РїР°СЂРѕР»СЊ." };
    }

    await createSession(user.id);
  } catch {
    return { ok: false, message: "РќРµ СѓРґР°Р»РѕСЃСЊ РІРѕР№С‚Рё. РџРѕРїСЂРѕР±СѓР№С‚Рµ РїРѕР·Р¶Рµ." };
  }
  redirect(nextPath);
}

export async function logoutAction(formData: FormData): Promise<void> {
  const csrf = String(formData.get("csrf") || "");
  try {
    await assertCsrf(csrf);
  } catch {
    redirect("/");
  }
  await deleteCurrentSession();
  redirect("/");
}

export async function getAuthContext() {
  return getCurrentUser();
}

