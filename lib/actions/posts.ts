"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/container";
import type { ActionResult } from "./admin";
import type { Post } from "@/modules/posts/post.types";

// Server action của trình soạn bài: kiểm tra quyền, gọi PostAdminService, làm mới trang. Nghiệp vụ nằm trong modules/posts.

export type SavedPost = Pick<Post, "id" | "slug" | "status" | "published_at" | "cover_path" | "cover_url" | "updated_at">;
const pick = (p: Post): SavedPost => ({
  id: p.id,
  slug: p.slug,
  status: p.status,
  published_at: p.published_at,
  cover_path: p.cover_path,
  cover_url: p.cover_url,
  updated_at: p.updated_at,
});

/** Blog, /ma, /chu-de, sitemap, RSS đều đọc bài nên làm mới cả cây. */
const refresh = () => revalidatePath("/", "layout");

export async function savePost(id: number | null, draft: unknown): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.save(id, draft);
  if (!r.ok) return { ok: false, message: r.error };
  if (r.value.status === "published") refresh();
  return { ok: true, message: "Đã lưu", data: pick(r.value) };
}

export async function publishPost(id: number, publishAt: string | null): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.publish(id, { publish_at: publishAt });
  if (!r.ok) return { ok: false, message: r.error };
  refresh();
  const later = Date.parse(r.value.published_at ?? "") > Date.now();
  return { ok: true, message: later ? "Đã hẹn giờ đăng." : "Đã đăng bài.", data: pick(r.value) };
}

export async function unpublishPost(id: number): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.unpublish(id);
  if (!r.ok) return { ok: false, message: r.error };
  refresh();
  return { ok: true, message: "Đã gỡ bài về bản nháp." };
}

export async function pinPost(id: number, featured: boolean): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.setFeatured(id, featured === true);
  if (!r.ok) return { ok: false, message: r.error };
  refresh();
  return { ok: true, message: featured ? "Đã ghim bài." : "Đã bỏ ghim." };
}

export async function duplicatePost(id: number): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.duplicate(id);
  if (!r.ok) return { ok: false, message: r.error };
  return { ok: true, message: "Đã tạo bản nháp mới.", data: pick(r.value) };
}

export async function deletePost(id: number): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.remove(id);
  if (!r.ok) return { ok: false, message: r.error };
  refresh();
  return { ok: true, message: "Đã xoá bài." };
}

export async function uploadPostImage(form: FormData): Promise<ActionResult> {
  const { posts } = await requireAdmin();
  const r = await posts.uploadImage(form.get("file"));
  if (!r.ok) return { ok: false, message: r.error };
  return { ok: true, message: "Đã tải ảnh", data: r.value };
}
