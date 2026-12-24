import Link from "next/link";
import BlogFrame from "../BlogFrame";
import LinkPending from "../LinkPending";
import { PostList } from "../PostCard";
import { getPublicPostService } from "@/lib/container";
import { getBlogDictionary } from "@/lib/i18n/blog-dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { POST_CATEGORIES, type PostCategory } from "@/modules/posts/post.types";

export type FeedTab = "latest" | "featured" | PostCategory;

/** Trang chủ blog và các tab: Mới nhất (/), Nổi bật (/noi-bat), từng danh mục (/chuyen-muc/...). */
export default async function FeedPage({ locale, tab }: { locale: Locale; tab: FeedTab }) {
  const t = getBlogDictionary(locale);
  const posts = await getPublicPostService().list(
    tab === "latest" ? { limit: 30 } : tab === "featured" ? { orderBy: "views", limit: 30 } : { category: tab, limit: 30 },
  );
  const tabs: { key: FeedTab; href: string; label: string }[] = [
    { key: "latest", href: "/", label: t.tabs.latest },
    { key: "featured", href: "/noi-bat", label: t.tabs.featured },
    ...POST_CATEGORIES.map((c) => ({ key: c.value, href: `/chuyen-muc/${c.value}`, label: locale === "en" ? c.en : c.label })),
  ];
  return (
    <BlogFrame locale={locale}>
      <h1 className="sr-only">{t.meta.home.title}</h1>
      <nav className="b-tabs" aria-label={t.nav.label}>
        {tabs.map((x) => (
          <Link key={x.key} href={localizeHref(x.href, locale)} aria-current={x.key === tab ? "page" : undefined}>
            {x.label}
            <LinkPending feed />
          </Link>
        ))}
      </nav>
      <PostList posts={posts} locale={locale} t={t} />
    </BlogFrame>
  );
}
