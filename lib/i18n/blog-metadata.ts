import type { Metadata } from "next";
import { fill, getBlogDictionary, type BlogDictionary } from "./blog-dictionary";
import { localizeHref, type Locale } from "./locale";

/** Tiêu đề, mô tả của trang blog (chỉ tiếng Việt, không có bản /en). `x` thay vào {x} (tên mã, chủ đề...). */
export function blogMetadata(locale: Locale, page: keyof BlogDictionary["meta"], path: string, x = ""): Metadata {
  const m = getBlogDictionary(locale).meta[page];
  const title = fill(m.title, x);
  const description = fill(m.description, x);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: localizeHref(path, locale),
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: { title, description, locale: locale === "en" ? "en_US" : "vi_VN", siteName: "Insights Chứng Khoán", type: "website" },
  };
}
