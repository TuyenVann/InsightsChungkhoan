import { compressImage } from "@/lib/client/compress-image";
import { uploadPostImage } from "@/lib/actions/posts";
import type { PostCategory } from "@/modules/posts/post.types";

/** Phần thông tin bài ngoài nội dung, trình soạn và hộp đăng bài dùng chung. */
export type EditorMeta = {
  title: string;
  subtitle: string;
  summary: string;
  cover_path: string | null;
  cover_url: string | null;
  category: PostCategory;
  symbols: string[];
  tags: string[];
  featured: boolean;
  slug: string;
};

/** Nén ảnh rồi tải lên kho "posts"; trả về đường dẫn + URL. */
export async function uploadImage(file: File): Promise<{ path: string; url: string }> {
  const { blob } = await compressImage(file);
  const form = new FormData();
  form.set("file", new File([blob], "image", { type: blob.type }));
  const r = await uploadPostImage(form);
  if (!r.ok) throw new Error(r.message);
  return r.data as { path: string; url: string };
}

