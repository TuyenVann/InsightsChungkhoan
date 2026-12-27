// Bài viết đề xuất ở trang tư vấn: bấm vào thẻ thì sang bài trên blog.
import Image from "next/image";
import Link from "next/link";
import Dots from "@/components/Dots";
import { Arrow } from "@/components/Icons";
import { postDate } from "@/components/blog/format";
import { categoryLabel, type PostSummary } from "@/modules/posts/post.types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { Ghost, Title } from "./Heading";

type Props = { posts: PostSummary[]; t: Dictionary; locale: Locale };

export default function RecommendedPosts({ posts, t, locale }: Props) {
  if (posts.length === 0) return null;
  return (
    <section id="bai-viet" className="sec bg-bg2">
      <Ghost text={t.sections.posts.ghost} />
      <div className="wrap">
        <Title {...t.sections.posts} />
        <div className="grid gap-8 md:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={localizeHref(`/bai-viet/${p.slug}`, locale)} className="reveal card group flex flex-col border border-ink/10 !p-0">
              <Cover post={p} />
              <div className="flex flex-1 flex-col p-7">
                <span className="kicker kicker-accent">{categoryLabel(p.category, locale)}</span>
                <h3 className="mt-3 line-clamp-3 group-hover:text-accent">{p.title}</h3>
                {p.subtitle && <p className="mt-3 line-clamp-2">{p.subtitle}</p>}
                <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-[13px] text-muted">
                  <span>
                    {postDate(p.published_at, locale)} · {p.reading_minutes} {t.posts.min}
                  </span>
                  <span className="lnk inline-flex shrink-0 items-center gap-2">
                    {t.posts.read} <Arrow className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="reveal mt-12 text-center">
          <Link href={localizeHref("/", locale)} className="btn">
            {t.posts.all} <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Ảnh bìa; bài chưa có ảnh thì hiện khung màu (bài phân tích mã kèm tên mã) để các thẻ vẫn cao bằng nhau. */
function Cover({ post }: { post: PostSummary }) {
  if (post.cover_url)
    return (
      <span className="relative block aspect-video overflow-hidden">
        <Image src={post.cover_url} alt="" fill sizes="(max-width: 767px) 100vw, 380px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
      </span>
    );
  return (
    <span className="relative grid aspect-video place-items-center overflow-hidden bg-accent text-[34px] font-bold text-white" aria-hidden="true">
      {(post.category === "phan-tich-ma" && post.symbols[0]) || "Insights"}
      <Dots cols={4} rows={3} className="absolute bottom-3 right-3 opacity-40" />
    </span>
  );
}
