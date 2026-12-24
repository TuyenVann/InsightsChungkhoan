import type * as site from "@/content/site";

export type SectionKey =
  | "profile" | "links" | "socials" | "portfolioSocials" | "about" | "services" | "skills" | "works"
  | "alc" | "experience" | "education" | "tiers" | "testimonials" | "contact" | "author";

export type ContentRow = { key: string; data: unknown; updated_at: string };

type Site = typeof site;
/** Toàn bộ nội dung các trang sau khi gộp bản lưu trong Admin với mặc định. */
export type SiteContent = Pick<Site, SectionKey | "menu" | "workTabs">;
