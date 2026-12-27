"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/container";
import type { ActionResult } from "./admin";
import { AUTHOR_SLUGS, type AuthorProfile } from "@/modules/authors/author.types";

export async function saveAuthor(profile: AuthorProfile): Promise<ActionResult> {
  const { authors } = await requireAdmin();
  const r = await authors.save(AUTHOR_SLUGS[0], profile);
  if (!r.ok) return { ok: false, message: r.error };
  revalidatePath("/", "layout");
  return { ok: true, message: "Đã lưu. Trang cá nhân đã cập nhật.", data: r.value };
}
