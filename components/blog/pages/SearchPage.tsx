import BlogFrame from "../BlogFrame";
import PostFeed from "../PostFeed";
import { getPublicPostService } from "@/lib/container";
import { fill } from "@/lib/i18n/blog-dictionary";
import { getBlogText } from "@/lib/i18n/blog-text";
import type { Locale } from "@/lib/i18n/locale";

/** /tim?q=... : tìm theo tiêu đề, mô tả hoặc đúng mã cổ phiếu. Trang động (theo từ khoá). */
export default async function SearchPage({ locale, q }: { locale: Locale; q: string }) {
  const t = await getBlogText(locale);
  const term = q.trim().slice(0, 80);
  const query = { search: term };
  const page = term ? await getPublicPostService().firstPage(query) : { posts: [], more: false };
  return (
    <BlogFrame locale={locale} search={term}>
      <h1 className="b-h1">{term ? fill(t.list.searchFor, term) : t.list.searchTitle}</h1>
      <form action="" className="b-search b-only-sm mt-4" style={{ width: "100%" }} role="search">
        <input name="q" type="search" defaultValue={term} placeholder={t.header.search} aria-label={t.header.search} />
      </form>
      {!term ? (
        <p className="b-mute mt-4">{t.list.searchHint}</p>
      ) : page.posts.length === 0 ? (
        <p className="b-mute mt-4">{t.list.searchNone}</p>
      ) : (
        <PostFeed page={page} query={query} locale={locale} t={t} />
      )}
    </BlogFrame>
  );
}
