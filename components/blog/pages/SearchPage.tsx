import BlogFrame from "../BlogFrame";
import { PostList } from "../PostCard";
import { getPublicPostService } from "@/lib/container";
import { fill, getBlogDictionary } from "@/lib/i18n/blog-dictionary";
import type { Locale } from "@/lib/i18n/locale";

/** /tim?q=... : tìm theo tiêu đề, mô tả hoặc đúng mã cổ phiếu. Trang động (theo từ khoá). */
export default async function SearchPage({ locale, q }: { locale: Locale; q: string }) {
  const t = getBlogDictionary(locale);
  const term = q.trim().slice(0, 80);
  const posts = term ? await getPublicPostService().list({ search: term, limit: 30 }) : [];
  return (
    <BlogFrame locale={locale} search={term}>
      <h1 className="b-h1">{term ? fill(t.list.searchFor, term) : t.list.searchTitle}</h1>
      <form action="" className="b-search b-only-sm mt-4" style={{ width: "100%" }} role="search">
        <input name="q" type="search" defaultValue={term} placeholder={t.header.search} aria-label={t.header.search} />
      </form>
      {!term ? (
        <p className="b-mute mt-4">{t.list.searchHint}</p>
      ) : posts.length === 0 ? (
        <p className="b-mute mt-4">{t.list.searchNone}</p>
      ) : (
        <PostList posts={posts} locale={locale} t={t} />
      )}
    </BlogFrame>
  );
}
