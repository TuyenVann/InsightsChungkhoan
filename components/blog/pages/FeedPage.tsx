import Link from "next/link";
import BlogFrame from "../BlogFrame";
import LinkPending from "../LinkPending";
import PostFeed from "../PostFeed";
import TabInk from "../TabInk";
import { getPublicPostService } from "@/lib/container";
import { getBlogText } from "@/lib/i18n/blog-text";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { FeedQuery } from "@/modules/posts/post.query";
import { POST_CATEGORIES, type PostCategory } from "@/modules/posts/post.types";

export type FeedTab = "latest" | "featured" | PostCategory;

/** Trang chủ blog và các tab: Mới nhất (/), Nổi bật (/noi-bat), từng danh mục (/chuyen-muc/...). */
export default async function FeedPage({ locale, tab }: { locale: Locale; tab: FeedTab }) {
  const t = await getBlogText(locale);
  const query: FeedQuery = tab === "latest" ? {} : tab === "featured" ? { orderBy: "views" } : { category: tab };
  const page = await getPublicPostService().firstPage(query);
  const tabs: { key: FeedTab; href: string; label: string }[] = [
    { key: "latest", href: "/", label: t.tabs.latest },
    { key: "featured", href: "/noi-bat", label: t.tabs.featured },
    ...POST_CATEGORIES.map((c) => ({ key: c.value, href: `/chuyen-muc/${c.value}`, label: locale === "en" ? c.en : c.label })),
  ];
  return (
    <BlogFrame locale={locale}>
      <h1 className="sr-only">{t.meta.home.title}</h1>
      <nav className="b-tabs stick" aria-label={t.nav.label}>
        {tabs.map((x) => (
          <Link key={x.key} href={localizeHref(x.href, locale)} aria-current={x.key === tab ? "page" : undefined}>
            {x.label}
            <LinkPending feed />
          </Link>
        ))}
        <TabInk group="feed" active={tab} />
      </nav>
      <PostFeed page={page} query={query} locale={locale} t={t} />
    </BlogFrame>
  );
}
