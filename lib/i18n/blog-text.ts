import "server-only";
import { cache } from "react";
import { getPublicAuthorService } from "../container";
import { AUTHOR_SLUGS } from "@/modules/authors/author.types";
import { getBlogDictionary, type BlogDictionary } from "./blog-dictionary";
import type { Locale } from "./locale";

/** Tên hiển thị của tác giả, sửa ở trang Sửa hồ sơ. Đọc một lần cho mỗi lượt dựng trang. */
export const getAuthorName = cache(async (): Promise<string> => {
  const author = await getPublicAuthorService().get(AUTHOR_SLUGS[0]);
  return author?.name || getBlogDictionary("vi").author.name;
});

/** Từ điển blog với tên tác giả đang dùng. Chỗ nào hiện tên tác giả thì lấy chữ từ đây thay vì getBlogDictionary. */
export async function getBlogText(locale: Locale): Promise<BlogDictionary> {
  const t = getBlogDictionary(locale);
  return { ...t, author: { ...t.author, name: await getAuthorName() } };
}
