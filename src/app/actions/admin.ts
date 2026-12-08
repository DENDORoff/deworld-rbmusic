"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertCsrf, requireAdmin } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { setSiteSetting } from "@/lib/settings";

export type AdminSettingsState = { ok: boolean; message: string };

const settingsSchema = z.object({
  csrf: z.string().min(10),
  announcement: z.string().max(300).optional(),
  supportEmail: z.string().email().max(254),
  legalEmail: z.string().email().max(254),
});

export async function updateSettingsAction(_prev: AdminSettingsState, formData: FormData): Promise<AdminSettingsState> {
  try {
    const parsed = settingsSchema.safeParse({
      csrf: String(formData.get("csrf") || ""),
      announcement: String(formData.get("announcement") || "").trim(),
      supportEmail: String(formData.get("supportEmail") || "").trim(),
      legalEmail: String(formData.get("legalEmail") || "").trim(),
    });
    if (!parsed.success) return { ok: false, message: "Проверьте поля настроек." };
    await assertCsrf(parsed.data.csrf);
    await requireAdmin();

    await setSiteSetting("announcement", parsed.data.announcement || "");
    await setSiteSetting("supportEmail", parsed.data.supportEmail);
    await setSiteSetting("legalEmail", parsed.data.legalEmail);
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, message: "Настройки сохранены." };
  } catch {
    return { ok: false, message: "Не удалось сохранить настройки." };
  }
}

export async function cleanupLoginAttemptsAction(formData: FormData): Promise<void> {
  const csrf = String(formData.get("csrf") || "");
  await assertCsrf(csrf);
  await requireAdmin();
  await dbQuery(`DELETE FROM login_attempts WHERE created_at < NOW() - INTERVAL '2 days'`);
  revalidatePath("/admin");
}
