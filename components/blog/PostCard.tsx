import Image from "next/image";
import Link from "next/link";
import Icon from "./Icon";
import { compact, postDate } from "./format";
import { categoryLabel, type PostSummary } from "@/modules/posts/post.types";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";

import { AUTHOR_HREF, AVATAR_SRC } from "./avatar";
export const AVATAR = AVATAR_SRC;

/** Phần chữ thẻ bài cần; thẻ tải thêm chạy ở trình duyệt nên không gửi cả từ điển. */
export type CardText = Pick<BlogDictionary, "author" | "card">;
type CardProps = { post: PostSummary; locale: Locale; t: CardText; priority?: boolean };

/** Dòng tác giả nhỏ phía trên tiêu đề; bấm tên hoặc ảnh sang trang tác giả. */
export function AuthorMeta({ post, locale, t }: Omit<CardProps, "priority">) {
  return (
    <div className="b-meta">
      <Link href={localizeHref(AUTHOR_HREF, locale)} className="flex items-center gap-2">
        <Image src={AVATAR} alt="" width={20} height={20} className="b-avatar" />
        <b>{t.author.name}</b>
      </Link>
      <span>·</span>
      <Link href={localizeHref(`/chuyen-muc/${post.category}`, locale)} className="overflow-hidden text-ellipsis">
        {categoryLabel(post.category, locale)}
      </Link>
    </div>
  );
}

/** Thẻ bài trong danh sách: chữ bên trái, ảnh bìa nhỏ bên phải. */
export default function PostCard({ post, locale, t, priority }: CardProps) {
  const href = localizeHref(`/bai-viet/${post.slug}`, locale);
  return (
    <article className={`b-card ${post.cover_url ? "" : "nocover"}`}>
      <div className="min-w-0">
        <AuthorMeta post={post} locale={locale} t={t} />
        <Link href={href}>
          <h2>{post.title}</h2>
          {post.subtitle && <p>{post.subtitle}</p>}
        </Link>
        <div className="b-foot">
          {post.featured && (
            <span className="b-pin">
              <Icon name="pin" size={15} />
              {t.card.pinned}
            </span>
          )}
          <span>{postDate(post.published_at, locale)}</span>
          {post.symbols.map((s) => (
            <Link key={s} href={localizeHref(`/ma/${s}`, locale)} className="b-tick">
              {s}
            </Link>
          ))}
          <span>
            <Icon name="clock" size={15} />
            {post.reading_minutes} {t.card.min}
          </span>
          {post.views > 0 && (
            <span>
              <Icon name="eye" size={15} />
              {compact(post.views, locale)}
            </span>
          )}
        </div>
      </div>
      {post.cover_url && (
        <Link href={href} className="b-thumb" tabIndex={-1} aria-hidden="true">
          <Image src={post.cover_url} alt="" fill sizes="(max-width: 800px) 96px, 160px" priority={priority} />
        </Link>
      )}
    </article>
  );
}

export function PostList({ posts, locale, t }: { posts: PostSummary[]; locale: Locale; t: BlogDictionary }) {
  if (posts.length === 0)
    return (
      <div className="b-empty">
        <b>{t.empty.title}</b>
        {t.empty.text}
      </div>
    );
  return posts.map((p, i) => <PostCard key={p.id} post={p} locale={locale} t={t} priority={i < 2} />);
}
