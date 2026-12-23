import type { Locale } from "@/lib/i18n/locale";

const VN_TZ = "Asia/Ho_Chi_Minh";

/** Ngày đăng: "20/12/2026" (vi) hoặc "Dec 20, 2026" (en), theo giờ Việt Nam để server và trình duyệt ra cùng kết quả. */
export function postDate(iso: string | null, locale: Locale) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    timeZone: VN_TZ,
    day: locale === "en" ? "numeric" : "2-digit",
    month: locale === "en" ? "short" : "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

/** 1234 → "1,2K" (vi) / "1.2K" (en). Dùng K/M quen thuộc thay cho "N" (nghìn) của Intl tiếng Việt. */
export function compact(n: number, locale: Locale) {
  if (n < 1000) return String(n);
  const [v, unit] = n < 1_000_000 ? [n / 1000, "K"] : [n / 1_000_000, "M"];
  const s = (Math.round(v * 10) / 10).toString();
  return (locale === "en" ? s : s.replace(".", ",")) + unit;
}
