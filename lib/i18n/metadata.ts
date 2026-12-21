import type { Metadata } from "next";
import { getDictionary, type Dictionary } from "./dictionary";
import { localizeHref, type Locale } from "./locale";

/** Tiêu đề, mô tả và link hreflang VI/EN của một trang công khai. `path` là đường dẫn tiếng Việt. */
export function pageMetadata(locale: Locale, page: keyof Dictionary["meta"], path: string): Metadata {
  const { title, description } = getDictionary(locale).meta[page];
  return {
    title,
    description,
    alternates: {
      canonical: localizeHref(path, locale),
      languages: { vi: path, en: localizeHref(path, "en"), "x-default": path },
    },
    openGraph: { title, description, locale: locale === "en" ? "en_US" : "vi_VN" },
  };
}
