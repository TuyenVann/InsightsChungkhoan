"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import PostCard, { type CardText } from "./PostCard";
import PostListSkeleton from "./PostListSkeleton";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";
import type { Locale } from "@/lib/i18n/locale";
import { feedSearchParams, type FeedQuery } from "@/modules/posts/post.query";
import type { PostPage, PostSummary } from "@/modules/posts/post.types";

type Loaded = { posts: PostSummary[]; offset: number; more: boolean };

/** Tải trước khi người đọc chạm đáy, để cuộn đều không phải chờ. */
const PRELOAD = "600px 0px";
const KEEP_MS = 10 * 60_000;

// Nhớ phần đã tải của từng danh sách: mở một bài rồi bấm Quay lại thì các bài vẫn còn, trình duyệt cuộn về đúng chỗ cũ.
const memory = new Map<string, Loaded & { at: number }>();
function recall(key: string): Loaded | undefined {
  const m = memory.get(key);
  return m && Date.now() - m.at < KEEP_MS ? m : undefined;
}

type Props = { query: FeedQuery; start: number; shown: number[]; locale: Locale; t: CardText & Pick<BlogDictionary, "more"> };

/** Các trang sau của danh sách bài: cuộn gần tới cuối thì tự tải. Nút bấm dành cho bàn phím và khi tải lỗi. */
export default function MorePosts({ query, start, shown, locale, t }: Props) {
  const key = feedSearchParams(query, start);
  const [state, setState] = useState<Loaded>(() => recall(key) ?? { posts: [], offset: start, more: true });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const busy = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  const { posts, offset, more } = state;

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus("loading");
    try {
      const res = await fetch(`/api/posts?${feedSearchParams(query, offset)}`);
      if (!res.ok) throw new Error(String(res.status));
      const page = (await res.json()) as PostPage;
      const next = { posts: [...posts, ...page.posts], offset: offset + page.posts.length, more: page.more };
      memory.set(key, { ...next, at: Date.now() });
      setState(next);
      setStatus("idle");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }, [query, key, offset, posts]);

  // Gắn lại sau mỗi lần tải: nếu cuối danh sách vẫn còn trong tầm nhìn (màn hình cao) thì tải tiếp. Lỗi thì chờ bấm nút.
  useEffect(() => {
    if (!more || status !== "idle" || !end.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: PRELOAD });
    io.observe(end.current);
    return () => io.disconnect();
  }, [more, status, load]);

  // Có bài mới đăng giữa chừng thì vị trí các bài bị đẩy xuống, trang sau có thể trả lại bài đã hiện.
  const seen = new Set(shown);
  const fresh = posts.filter((p) => !seen.has(p.id) && seen.add(p.id));
  return (
    <>
      {fresh.map((p) => (
        <PostCard key={p.id} post={p} locale={locale} t={t} />
      ))}
      {status === "loading" && <PostListSkeleton count={2} />}
      {more ? (
        <div ref={end} className="b-loadmore">
          {status === "error" && <p role="alert">{t.more.error}</p>}
          {status !== "loading" && (
            <button type="button" className="b-btn line" onClick={load}>
              {status === "error" ? t.more.retry : t.more.load}
            </button>
          )}
        </div>
      ) : (
        <p className="b-loadmore">{t.more.end}</p>
      )}
    </>
  );
}
