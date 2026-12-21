import { z } from "zod";
import { MOMENT_CATEGORIES, type MomentCategory } from "./moment.types";

const category = z.enum(MOMENT_CATEGORIES.map((c) => c.value) as [MomentCategory, ...MomentCategory[]], { error: "Chọn nhóm ảnh" });
const takenOn = z.iso.date({ error: "Ngày chụp chưa đúng" });
// Chú thích không bắt buộc: bỏ trống thì lưu chuỗi rỗng.
const caption = z.string().trim().max(200, "Chú thích tối đa 200 ký tự").nullish().transform((s) => s ?? "");
const story = z
  .string()
  .trim()
  .max(3000, "Câu chuyện tối đa 3000 ký tự")
  .nullish()
  .transform((s) => s || null);
const size = z.coerce.number().int().min(1).max(10000);

// Bản tiếng Anh: không bắt buộc, trống thì lưu null.
const captionEn = z.string().trim().max(200, "Caption tiếng Anh tối đa 200 ký tự").nullish().transform((s) => s || null);
const storyEn = z.string().trim().max(3000, "Story tiếng Anh tối đa 3000 ký tự").nullish().transform((s) => s || null);

export const MomentPatchSchema = z.object({ taken_on: takenOn, category, caption, story, caption_en: captionEn, story_en: storyEn });
export const MomentInputSchema = MomentPatchSchema.extend({ width: size, height: size });

/** Ảnh đã được nén ở trình duyệt; máy chủ vẫn chặn loại và cỡ file. */
export const IMAGE_TYPES = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" } as const;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
