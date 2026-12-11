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
    if (raw.website) return { ok: false, message: "Не удалось обработать форму." };
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, message: "Проверьте корректность полей формы." };
    const data = parsed.data;
    await assertCsrf(data.csrf);

    if (data.agree !== "on") {
      return { ok: false, message: "Для регистрации нужно согласие на обработку данных и принятие условий.", field: "agree" };
    }
    const nameErr = validateDisplayName(data.name);
    if (nameErr) return { ok: false, message: nameErr, field: "name" };
    if (!validateEmail(data.email)) return { ok: false, message: "Укажите корректный email.", field: "email" };
    const passErr = validatePassword(data.password);
    if (passErr) return { ok: false, message: passErr, field: "password" };
    if (data.password !== data.confirmPassword) {
      return { ok: false, message: "Пароли не совпадают.", field: "confirmPassword" };
    }

    const email = normalizeEmail(data.email);
    const existing = await dbOne<{ id: string }>(`SELECT id FROM users WHERE email_normalized = $1 LIMIT 1`, [email]);
    if (existing) {
      return { ok: false, message: "Аккаунт с этим email уже существует. Попробуйте войти.", field: "email" };
    }

    const passwordHash = await hashPassword(data.password);
    const created = await dbOne<{ id: string }>(
      `INSERT INTO users (email, email_normalized, password_hash, display_name, role)
       VALUES ($1, $2, $3, $4, 'user')
       RETURNING id`,
      [email, email, passwordHash, data.name.trim()],
    );
    if (!created) return { ok: false, message: "Не удалось создать аккаунт. Попробуйте позже." };

    await createSession(created.id);
  } catch {
    return { ok: false, message: "Не удалось завершить регистрацию. Попробуйте позже." };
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
    if (raw.website) return { ok: false, message: "Не удалось обработать форму." };
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, message: "Проверьте email и пароль." };
    const data = parsed.data;
    await assertCsrf(data.csrf);

    const safeNext = data.next && data.next.startsWith("/") && !data.next.startsWith("//") ? data.next : "/account";
    nextPath = safeNext;

    if (!validateEmail(data.email)) return { ok: false, message: "Укажите корректный email.", field: "email" };

    const rate = await checkLoginRateLimit(data.email);
    if (!rate.ok) {
      return { ok: false, message: `Слишком много попыток входа. Попробуйте снова через ${rate.retryAfterMinutes} минут.` };
    }

    const email = normalizeEmail(data.email);
    const user = await dbOne<{ id: string; password_hash: string }>(
      `SELECT id, password_hash FROM users WHERE email_normalized = $1 LIMIT 1`,
      [email],
    );

    const valid = user ? await verifyPassword(data.password, user.password_hash) : false;
    await recordLoginAttempt(email, valid);

    if (!user || !valid) {
      return { ok: false, message: "Неверный email или пароль." };
    }

    await createSession(user.id);
  } catch {
    return { ok: false, message: "Не удалось войти. Попробуйте позже." };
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

