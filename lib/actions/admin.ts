"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminContext, requireAdmin } from "@/lib/container";

// Server action chỉ làm 3 việc: kiểm tra quyền, gọi service, làm mới cache trang. Nghiệp vụ nằm trong modules/.

export type ActionResult = { ok: true; message: string; data?: unknown } | { ok: false; message: string };

export async function signIn(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { auth } = await getAdminContext();
  const r = await auth.signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!r.ok) return { ok: false, message: r.error };
  redirect("/admin");
}

export async function signOut() {
  await (await getAdminContext()).auth.signOut();
  redirect("/");
}

function refreshPages() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

export async function saveSection(key: string, data: unknown): Promise<ActionResult> {
  const { content } = await requireAdmin();
  const r = await content.save(key, data);
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật.", data: r.value };
}

export async function resetSection(key: string): Promise<ActionResult> {
  const { content } = await requireAdmin();
  const r = await content.reset(key);
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã khôi phục nội dung mặc định." };
}

export async function editSignup(form: FormData) {
  const { signups } = await requireAdmin();
  const r = await signups.update({
    id: form.get("id"),
    status: form.get("status") ?? undefined,
    admin_note: form.get("admin_note") ?? undefined,
  });
  if (r.ok) revalidatePath("/admin", "layout");
}
