"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminContext, requireAdmin } from "@/lib/container";
import { LOCALES, type Locale } from "@/lib/i18n/locale";

// Server action chỉ làm 3 việc: kiểm tra quyền, gọi service, làm mới cache trang. Nghiệp vụ nằm trong modules/.

export type ActionResult = { ok: true; message: string; data?: unknown } | { ok: false; message: string };

export async function signIn(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { auth } = await getAdminContext();
  const r = await auth.signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!r.ok) return { ok: false, message: r.error };
  redirect(safeNext(form.get("next")));
}

/** Sau đăng nhập quay về trang đang xem (chỉ đường dẫn nội bộ, chặn "//evil.com"). Mặc định về blog. */
function safeNext(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}

export async function signOut() {
  await (await getAdminContext()).auth.signOut();
  redirect("/");
}

/** Nội dung dùng chung nhiều trang (/, /tuyen, /tuyen/khoanh-khac, Admin) nên làm mới cả cây. */
function refreshPages() {
  revalidatePath("/", "layout");
}

// Server action nhận dữ liệu từ trình duyệt: ngôn ngữ lạ thì coi như tiếng Việt.
const asLocale = (v: unknown): Locale => (LOCALES.includes(v as Locale) ? (v as Locale) : "vi");

export async function saveSection(key: string, data: unknown, locale?: Locale): Promise<ActionResult> {
  const { content } = await requireAdmin();
  const r = await content.save(key, data, asLocale(locale));
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã lưu. Trang đã cập nhật.", data: r.value };
}

export async function resetSection(key: string, locale?: Locale): Promise<ActionResult> {
  const { content } = await requireAdmin();
  const r = await content.reset(key, asLocale(locale));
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

// ---- Khoảnh khắc ----
const momentFields = (form: FormData) => ({
  taken_on: form.get("taken_on"),
  category: form.get("category"),
  caption: form.get("caption"),
  story: form.get("story"),
  caption_en: form.get("caption_en"),
  story_en: form.get("story_en"),
  width: form.get("width"),
  height: form.get("height"),
});

export async function addMoment(form: FormData): Promise<ActionResult> {
  const { moments } = await requireAdmin();
  const r = await moments.create(form.get("file"), momentFields(form));
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã thêm ảnh.", data: r.value };
}

export async function editMoment(id: number, form: FormData): Promise<ActionResult> {
  const { moments } = await requireAdmin();
  const r = await moments.update(id, momentFields(form));
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã lưu." };
}

export async function deleteMoment(id: number): Promise<ActionResult> {
  const { moments } = await requireAdmin();
  const r = await moments.remove(id);
  if (!r.ok) return { ok: false, message: r.error };
  refreshPages();
  return { ok: true, message: "Đã xoá ảnh." };
}
