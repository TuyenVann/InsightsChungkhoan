import MorePosts from "./MorePosts";
import { PostList } from "./PostCard";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";
import type { Locale } from "@/lib/i18n/locale";
import type { FeedQuery } from "@/modules/posts/post.query";
import type { PostPage } from "@/modules/posts/post.types";

type Props = { page: PostPage; query: FeedQuery; locale: Locale; t: BlogDictionary; /** Bài đã hiện ở chỗ khác trên trang (bài ghim), không lặp lại. */ exclude?: number[] };

/** Danh sách bài: trang đầu dựng sẵn ở server, các trang sau tải khi cuộn tới. */
export default function PostFeed({ page, query, locale, t, exclude = [] }: Props) {
  const first = page.posts.filter((p) => !exclude.includes(p.id));
  return (
    <>
      {(first.length > 0 || !page.more) && <PostList posts={first} locale={locale} t={t} />}
      {page.more && (
        <MorePosts
          key={JSON.stringify(query)}
          query={query}
          start={page.posts.length}
          shown={[...exclude, ...first.map((p) => p.id)]}
          locale={locale}
          t={{ author: t.author, card: t.card, more: t.more }}
        />
      )}
    </>
  );
}
