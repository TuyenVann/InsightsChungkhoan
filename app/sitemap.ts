import type { MetadataRoute } from "next";
import { getPublicPostService } from "@/lib/container";
import { isViOnly, localizeHref } from "@/lib/i18n/locale";
import { absoluteUrl } from "@/lib/site-url";
import { POST_CATEGORIES } from "@/modules/posts/post.types";

// Sitemap cho Google: trang cố định, danh mục, bài, mã, chủ đề; mỗi trang kèm bản /en.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getPublicPostService();
  const [list, facets] = await Promise.all([posts.list({ limit: 1000 }), posts.facets()]);
  // Trang có bản /en thì kèm link ngôn ngữ; blog chỉ tiếng Việt.
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified,
    ...(isViOnly(path) ? {} : { alternates: { languages: { vi: absoluteUrl(path), en: absoluteUrl(localizeHref(path, "en")) } } }),
  });
  return [
    entry("/", list[0]?.published_at ?? undefined),
    entry("/tu-van"),
    entry("/tuyen"),
    entry("/tuyen/khoanh-khac"),
    entry("/tac-gia/tuyen"),
    entry("/tac-gia/tuyen/gioi-thieu"),
    entry("/ma"),
    entry("/chu-de"),
    ...POST_CATEGORIES.map((c) => entry(`/chuyen-muc/${c.value}`)),
    ...list.map((p) => entry(`/bai-viet/${p.slug}`, p.updated_at)),
    ...facets.symbols.map((f) => entry(`/ma/${f.slug}`)),
    ...facets.tags.map((f) => entry(`/chu-de/${f.slug}`)),
  ];
}
