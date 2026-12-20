import "server-only";
import * as site from "@/content/site";
import { sections, sectionSchema } from "@/content/sections";
import { listContent } from "./store";

type Site = typeof site;
export type SiteContent = Pick<
  Site,
  "profile" | "links" | "socials" | "about" | "services" | "skills" | "works" | "alc" | "experience" | "education" | "tiers" | "testimonials" | "contact"
> &
  Pick<Site, "menu" | "workTabs" | "posts">;

// Nội dung trang chủ: bản đã lưu trong Admin, phần nào chưa lưu thì dùng mặc định trong content/site.ts.
export async function getSiteContent(): Promise<SiteContent> {
  const rows = await listContent();
  const out: Record<string, unknown> = { menu: site.menu, workTabs: site.workTabs, posts: site.posts };
  for (const s of sections) {
    const row = rows.find((r) => r.key === s.key);
    const parsed = row ? sectionSchema(s).safeParse(row.data) : null;
    if (!parsed?.success) {
      out[s.key] = s.defaults;
    } else if (s.root.type === "group") {
      out[s.key] = { ...(s.defaults as object), ...(parsed.data as object) };
    } else {
      out[s.key] = parsed.data;
    }
  }
  return out as SiteContent;
}
