import type * as site from "@/content/site";

export type SectionKey =
  | "profile" | "links" | "socials" | "about" | "services" | "skills" | "works"
  | "alc" | "experience" | "education" | "tiers" | "testimonials" | "contact";

export type ContentRow = { key: string; data: unknown; updated_at: string };

type Site = typeof site;
/** Toàn bộ nội dung trang chủ sau khi gộp bản lưu trong Admin với mặc định. */
export type SiteContent = Pick<Site, SectionKey | "menu" | "workTabs" | "posts">;
