"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import MorePosts from "./MorePosts";
import PostCard, { type CardText } from "./PostCard";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";
import type { Locale } from "@/lib/i18n/locale";
import { rankForReader, unreadFirst } from "@/modules/feed/feed.ranking";
import { readingHistory } from "@/modules/feed/reading-history";
import type { FeedQuery } from "@/modules/posts/post.query";
import { FEED_PAGE_SIZE, type PostPage, type PostSummary } from "@/modules/posts/post.types";

export type FeedOrder = "for-you" | "unread-first";
type Props = { page: PostPage; order: FeedOrder; query: FeedQuery; locale: Locale; t: CardText & Pick<BlogDictionary, "more"> };

const PRELOAD = "600px 0px";
const KEEP_MS = 10 * 60_000;
/** Popstate xảy ra ngay trước khi danh sách hiện lại thì là người đọc bấm Quay lại. */
const BACK_MS = 3000;

// Đang đọc dở giữa danh sách, mở một bài rồi bấm Quay lại: giữ nguyên thứ tự và số bài để về đúng chỗ cũ.
// Còn ở đầu trang (chưa cuộn quá một màn hình) thì xếp lại luôn, bài vừa đọc không nằm trên đầu nữa.
const places = new Map<string, { ids: number[]; count: number; scroll: number; at: number }>();
let wentBackAt = 0;
if (typeof window !== "undefined") addEventListener("popstate", () => (wentBackAt = Date.now()));

function placeToKeep(key: string) {
  const p = places.get(key);
  const now = Date.now();
  return p && now - wentBackAt < BACK_MS && now - p.at < KEEP_MS && p.scroll > innerHeight ? p : undefined;
}

/**
 * Danh sách xếp theo người đọc. HTML tĩnh là thứ tự chung cho mọi khách; trình duyệt xếp lại theo các bài đã đọc trước khi
 * hiện ra (data-pending + CSS trong blog.css). `page` là các bài mới nhất, đủ để xếp tại chỗ mà không gọi server.
 */
export default function ReaderFeed({ page, order, query, locale, t }: Props) {
  const key = JSON.stringify([order, query]);
  const [posts, setPosts] = useState(page.posts);
  const [count, setCount] = useState(FEED_PAGE_SIZE);
  const [ready, setReady] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const kept = placeToKeep(key);
    if (kept) {
      const at = new Map(kept.ids.map((id, i) => [id, i]));
      const rank = (p: PostSummary) => at.get(p.id) ?? kept.ids.length;
      setPosts([...page.posts].sort((a, b) => rank(a) - rank(b)));
      setCount(kept.count);
    } else {
      const history = readingHistory.list();
      setPosts(order === "for-you" ? rankForReader(page.posts, history, Date.now()) : unreadFirst(page.posts, history));
    }
    setReady(true);
  }, [page, order, key]);

  const all = count >= posts.length;
  useEffect(() => {
    if (all || !end.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setCount((c) => c + FEED_PAGE_SIZE), { rootMargin: PRELOAD });
    io.observe(end.current);
    return () => io.disconnect();
  }, [all, count]);

  const remember = () => places.set(key, { ids: posts.map((p) => p.id), count, scroll: scrollY, at: Date.now() });
  return (
    <div className="b-feed" data-pending={ready ? undefined : ""} onClickCapture={remember}>
      {posts.slice(0, count).map((p, i) => (
        <PostCard key={p.id} post={p} locale={locale} t={t} priority={i < 2} />
      ))}
      {!all ? (
        <div ref={end} className="b-loadmore">
          <button type="button" className="b-btn line" onClick={() => setCount((c) => c + FEED_PAGE_SIZE)}>
            {t.more.load}
          </button>
        </div>
      ) : page.more ? (
        <MorePosts query={query} start={page.posts.length} shown={posts.map((p) => p.id)} locale={locale} t={t} />
      ) : (
        posts.length > FEED_PAGE_SIZE && <p className="b-loadmore">{t.more.end}</p>
      )}
    </div>
  );
}
