// Ngôn ngữ của trang. Tiếng Việt ở đường dẫn gốc (/, /tuyen…), tiếng Anh thêm tiền tố /en (/en, /en/tuyen…).
// File thuần, không phụ thuộc React/Next nên dùng được ở cả server lẫn client.

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";

const EN_PREFIX = "/en";

/** Trang chỉ có tiếng Việt: blog (bài viết chỉ viết tiếng Việt, trình duyệt tự dịch được). Link tới đây không thêm /en. */
const VI_ONLY = ["/dang-nhap", "/quan-ly-blog", "/bai-viet", "/tac-gia", "/ma", "/chu-de", "/chuyen-muc", "/noi-bat", "/tim", "/viet-bai"];
export const isViOnly = (href: string) => {
  const path = href.split(/[?#]/)[0];
  return path === "/" || VI_ONLY.some((p) => path === p || path.startsWith(`${p}/`));
};

/** Đường dẫn trong trang theo ngôn ngữ: "/tuyen" → "/en/tuyen", "/tu-van#lien-he" → "/en/tu-van#lien-he". Link ngoài, "#..." giữ nguyên. */
export function localizeHref(href: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//") || isViOnly(href)) return href;
  if (href.startsWith("/#") || href.startsWith("/?")) return EN_PREFIX + href.slice(1);
  return EN_PREFIX + href;
}

/** Ngôn ngữ của một pathname. */
export const localeOf = (pathname: string): Locale =>
  pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? "en" : "vi";

/** Bỏ tiền tố ngôn ngữ: "/en/tuyen" → "/tuyen". */
export function stripLocale(pathname: string): string {
  if (localeOf(pathname) !== "en") return pathname;
  return pathname.slice(EN_PREFIX.length) || "/";
}

/** Cùng trang ở ngôn ngữ khác, dùng cho nút VI | EN. */
export const switchLocalePath = (pathname: string, to: Locale) => localizeHref(stripLocale(pathname), to);
