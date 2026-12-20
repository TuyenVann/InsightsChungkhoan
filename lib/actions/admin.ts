"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sectionByKey, sectionSchema } from "@/content/sections";
import { requireAdmin, authReady } from "@/lib/admin";
import { authClient } from "@/lib/supabase/server";
import { saveContent, deleteContent, updateSignup } from "@/lib/store";

export type ActionResult = { ok: true; message: string; data?: unknown } | { ok: false; message: string };

export async function signIn(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  if (!authReady) return { ok: false, message: "Chưa cấu hình Supabase trên máy chủ." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const supabase = await authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "Email hoặc mật khẩu không đúng." };
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { ok: false, message: "Tài khoản này không có quyền quản lý." };
  }
  redirect("/admin");
}

export async function signOut() {
  if (authReady) {
    const supabase = await authClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function saveSection(key: string, data: unknown): Promise<ActionResult> {
  await requireAdmin();
  const section = sectionByKey(key);
  if (!section) return { ok: false, message: "Không tìm thấy phần nội dung này." };
  const parsed = sectionSchema(section).safeParse(data);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  try {
    await saveContent(key, parsed.data);
  } catch (e) {
    return { ok: false, message: `Lưu không được: ${(e as Error).message}` };
  }
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật.", data: parsed.data };
}

export async function resetSection(key: string): Promise<ActionResult> {
  await requireAdmin();
  if (!sectionByKey(key)) return { ok: false, message: "Không tìm thấy phần nội dung này." };
  try {
    await deleteContent(key);
  } catch (e) {
    return { ok: false, message: `Không khôi phục được: ${(e as Error).message}` };
  }
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã khôi phục nội dung mặc định." };
}

const SignupPatch = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(["new", "contacted", "done", "spam"]).optional(),
  admin_note: z.string().trim().max(2000).optional(),
});

export async function editSignup(form: FormData) {
  await requireAdmin();
  const parsed = SignupPatch.safeParse({
    id: form.get("id"),
    status: form.get("status") ?? undefined,
    admin_note: form.get("admin_note") ?? undefined,
  });
  if (!parsed.success) return;
  const { id, ...patch } = parsed.data;
  await updateSignup(id, patch);
  revalidatePath("/admin", "layout");
}
