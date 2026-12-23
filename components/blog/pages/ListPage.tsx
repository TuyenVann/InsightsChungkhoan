import Link from "next/link";
import BlogFrame from "../BlogFrame";
import { PostList } from "../PostCard";
import { getPublicPostService } from "@/lib/container";
import { fill, getBlogDictionary } from "@/lib/i18n/blog-dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { PostQuery } from "@/modules/posts/post.types";

/** Danh sách bài theo một mã (/ma/HPG) hoặc một chủ đề (/chu-de/thep). */
export default async function ListPage({ locale, title, query }: { locale: Locale; title: string; query: PostQuery }) {
  const t = getBlogDictionary(locale);
  const posts = await getPublicPostService().list({ ...query, limit: 50 });
  return (
    <BlogFrame locale={locale}>
      <h1 className="b-h1">{title}</h1>
      <p className="b-mute mt-2 mb-4 text-sm">{fill(t.list.posts, posts.length)}</p>
      <PostList posts={posts} locale={locale} t={t} />
    </BlogFrame>
  );
}

/** Trang mục lục: tất cả mã (/ma) hoặc tất cả chủ đề (/chu-de). */
export async function FacetIndexPage({ locale, kind }: { locale: Locale; kind: "symbols" | "tags" }) {
  const t = getBlogDictionary(locale);
  const facets = (await getPublicPostService().facets())[kind];
  const base = kind === "symbols" ? "/ma" : "/chu-de";
  return (
    <BlogFrame locale={locale}>
      <h1 className="b-h1">{kind === "symbols" ? t.list.symbolsTitle : t.list.topicsTitle}</h1>
      <p className="b-mute mt-2 mb-8">{kind === "symbols" ? t.list.symbolsText : t.list.topicsText}</p>
      {facets.length === 0 ? (
        <div className="b-empty">
          <b>{t.empty.title}</b>
        </div>
      ) : (
        <div className="b-chips">
          {facets.map((f) => (
            <Link key={f.slug} href={localizeHref(`${base}/${f.slug}`, locale)} className={kind === "symbols" ? "b-chip font-semibold" : "b-chip"}>
              {f.label} <span className="b-mute">· {f.count}</span>
            </Link>
          ))}
        </div>
      )}
    </BlogFrame>
  );
}
