import { z } from "zod";
import { POST_CATEGORIES, normalizeSymbol, slugify, type PostCategory, type PostDoc } from "./post.types";

const MAX_CONTENT_BYTES = 800_000;

const category = z.enum(POST_CATEGORIES.map((c) => c.value) as [PostCategory, ...PostCategory[]], { error: "Chọn danh mục" });

// Chỉ kiểm tra khung (doc → các khối có type); chi tiết từng nút do schema Tiptap xử lý khi dựng trang.
const content = z
  .looseObject({ type: z.literal("doc"), content: z.array(z.looseObject({ type: z.string() })).optional() })
  .refine((d) => JSON.stringify(d).length <= MAX_CONTENT_BYTES, "Bài quá dài (tối đa khoảng 800 KB).")
  .transform((d) => d as PostDoc);

const symbols = z
  .array(z.string())
  .default([])
  .transform((a) => [...new Set(a.map(normalizeSymbol).filter((s) => s.length >= 2))])
  .refine((a) => a.length <= 5, "Tối đa 5 mã cổ phiếu.");

const tags = z
  .array(z.string())
  .default([])
  .transform((a) => {
    // Bỏ trùng theo slug ("Thép" và "thep" là một tag).
    const out = new Map<string, string>();
    for (const t of a) {
      const label = t.trim().replace(/\s+/g, " ").slice(0, 40);
      const slug = slugify(label);
      if (slug && !out.has(slug)) out.set(slug, label);
    }
    return [...out.values()];
  })
  .refine((a) => a.length <= 8, "Tối đa 8 tag.");

// Đường dẫn ảnh trong kho "posts": 2026/uuid.webp
const coverPath = z
  .string()
  .regex(/^\d{4}\/[0-9a-f-]{36}\.(webp|jpg|png)$/, "Ảnh bìa không hợp lệ")
  .nullish()
  .transform((v) => v ?? null);

/** Bản nháp: cho phép thiếu tiêu đề. */
export const PostDraftSchema = z.object({
  title: z.string().trim().max(200, "Tiêu đề tối đa 200 ký tự").default(""),
  subtitle: z.string().trim().max(400, "Mô tả tối đa 400 ký tự").default(""),
  summary: z.string().trim().max(2000, "Tóm tắt tối đa 2000 ký tự").default(""),
  content,
  cover_path: coverPath,
  category: category.default("phan-tich-ma"),
  symbols,
  tags,
  featured: z.boolean().default(false),
  slug: z
    .string()
    .trim()
    .optional()
    .transform((s) => (s ? slugify(s) : undefined)),
});

/** Đăng bài: thời điểm đăng (trống = ngay bây giờ, tương lai = hẹn giờ). */
export const PublishSchema = z.object({
  publish_at: z.iso.datetime({ offset: true, error: "Thời gian hẹn đăng chưa đúng" }).nullish(),
});

export const IMAGE_TYPES = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" } as const;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
