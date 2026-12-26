import type { author } from "@/content/site";

/** Hồ sơ như lúc lưu: ảnh bìa là đường dẫn trong kho ảnh. */
export type AuthorProfile = typeof author;
/** Hồ sơ để hiển thị, kèm URL ảnh bìa. */
export type Author = AuthorProfile & { slug: string; cover_url: string | null };

/** Blog đang có một tác giả. Khi mở cho nhiều người viết thì đọc từ bảng tác giả, phần gọi AuthorService giữ nguyên. */
export const AUTHOR_SLUGS = ["tuyen"];

export const AUTHOR_NAME_MAX = 60;
