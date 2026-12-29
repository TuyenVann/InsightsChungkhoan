import Link from "next/link";
import BlogFrame from "../BlogFrame";
import LinkPending from "../LinkPending";
import { PostList } from "../PostCard";
import PostFeed from "../PostFeed";
import ReaderFeed from "../ReaderFeed";
import TabInk from "../TabInk";
import { getPublicPostService } from "@/lib/container";
import { getBlogText } from "@/lib/i18n/blog-text";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { FeedQuery } from "@/modules/posts/post.query";
import { POST_CATEGORIES, type PostCategory } from "@/modules/posts/post.types";

export type FeedTab = "for-you" | "featured" | PostCategory;

/** Trang chủ blog và các tab: Dành cho bạn (/), Nổi bật (/noi-bat), từng danh mục (/chuyen-muc/...).
 * Nổi bật là bảng xếp hạng chung; các tab còn lại xếp theo người đọc, bài đã đọc xuống cuối. */
export default async function FeedPage({ locale, tab }: { locale: Locale; tab: FeedTab }) {
  const t = await getBlogText(locale);
  const query: FeedQuery = tab === "for-you" ? {} : tab === "featured" ? { orderBy: "views" } : { category: tab };
  const service = getPublicPostService();
  const page = await (tab === "for-you" ? service.forYouPage() : tab === "featured" ? service.firstPage(query) : service.readerPage(query));
  const tabs: { key: FeedTab; href: string; label: string }[] = [
    { key: "for-you", href: "/", label: t.tabs.forYou },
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
      {page.posts.length === 0 ? (
        <PostList posts={[]} locale={locale} t={t} />
      ) : tab === "featured" ? (
        <PostFeed page={page} query={query} locale={locale} t={t} />
      ) : (
        <ReaderFeed
          key={tab}
          page={page}
          order={tab === "for-you" ? "for-you" : "unread-first"}
          query={query}
          locale={locale}
          t={{ author: t.author, card: t.card, more: t.more }}
        />
      )}
    </BlogFrame>
  );
}
