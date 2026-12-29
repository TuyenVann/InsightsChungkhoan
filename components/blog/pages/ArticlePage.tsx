import Image from "next/image";
import Link from "next/link";
import BlogHeader from "../BlogHeader";
import LeftNav from "../LeftNav";
import { BlogFooter, BlogShell, zaloLink } from "../BlogFrame";
import PostBody from "../PostBody";
import Icon from "../Icon";
import { AVATAR } from "../PostCard";
import { AUTHOR_HREF } from "../avatar";
import ReadTracker from "../ReadTracker";
import RelatedPosts from "../RelatedPosts";
import { EditLink, ShareBar, Toc, ViewBeacon } from "../ArticleClient";
import { compact, postDate } from "../format";
import { getPublicPostService } from "@/lib/container";
import { fill } from "@/lib/i18n/blog-dictionary";
import { getBlogText } from "@/lib/i18n/blog-text";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { absoluteUrl } from "@/lib/site-url";
import { tableOfContents } from "@/modules/posts/post.text";
import { categoryLabel, summaryRows, type Post } from "@/modules/posts/post.types";

/** Hiện 3 bài liên quan; gửi dư để trình duyệt bỏ qua bài khách đã đọc. */
const RELATED_SHOWN = 3;
const RELATED_SENT = 9;

/** Trang đọc bài: menu trái như trang chủ, cột bài 680px, mục lục ở cột phải, cuối bài có hộp tác giả và dòng mời vào nhóm Zalo. Không có nút mở tài khoản. */
export default async function ArticlePage({ locale, post }: { locale: Locale; post: Post }) {
  const t = await getBlogText(locale);
  const href = (p: string) => localizeHref(p, locale);
  const [zalo, related] = await Promise.all([zaloLink(locale), getPublicPostService().related(post, RELATED_SENT)]);
  const toc = tableOfContents(post.content);
  const rows = summaryRows(post.summary);
  const url = absoluteUrl(`/bai-viet/${post.slug}`);
  const nav = <LeftNav locale={locale} t={t.nav} />;

  // Dữ liệu có cấu trúc cho Google (bài viết + tác giả).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.subtitle || undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    image: post.cover_url ?? undefined,
    author: { "@type": "Person", name: t.author.name, url: absoluteUrl(AUTHOR_HREF) },
    mainEntityOfPage: url,
    inLanguage: "vi",
  };

  return (
    <BlogShell>
      <BlogHeader locale={locale} t={{ ...t.header, toggle: t.nav.toggle }} zaloHref={zalo} nav={nav} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ViewBeacon slug={post.slug} />
      <ReadTracker post={{ id: post.id, category: post.category, symbols: post.symbols, tag_slugs: post.tag_slugs }} />
      <div className="b-shell art">
      <div className="b-left">{nav}</div>
      <main className="b-main">
      <article className="b-article">
        <div className="flex items-center justify-between gap-4">
          <Link href={href(`/chuyen-muc/${post.category}`)} className="b-cat">
            {categoryLabel(post.category, locale)}
          </Link>
          <EditLink id={post.id} label={t.post.edit} />
        </div>
        <h1 className="b-title" lang="vi">
          {post.title}
        </h1>
        {post.subtitle && (
          <p className="b-subt" lang="vi">
            {post.subtitle}
          </p>
        )}
        <div className="b-au" style={{ marginTop: post.subtitle ? 0 : 24 }}>
          <Link href={href(AUTHOR_HREF)} aria-label={t.author.name}>
            <Image src={AVATAR} alt="" width={44} height={44} className="b-avatar" />
          </Link>
          <div>
            <Link href={href(AUTHOR_HREF)}>
              <b>{t.author.name}</b>
            </Link>
            <div className="r">
              {t.author.role} · {fill(t.post.minRead, post.reading_minutes)} · {postDate(post.published_at, locale)}
            </div>
          </div>
        </div>
        <div className="b-act">
          <span>
            <Icon name="eye" size={18} />
            {compact(post.views, locale)}
            <span className="hm">{t.card.views}</span>
          </span>
          <span style={{ flex: 1 }} />
          <ShareBar url={url} title={post.title} t={t.post} />
        </div>
        {t.post.viOnly && <p className="b-disc">{t.post.viOnly}</p>}
        {post.cover_url && (
          <div className="b-cover">
            <Image src={post.cover_url} alt="" fill sizes="(max-width: 728px) 100vw, 680px" priority />
          </div>
        )}
        {rows.length > 0 && (
          <section className="b-sum" lang="vi">
            <h4>{t.post.summary}</h4>
            <dl>
              {post.symbols.length > 0 && (
                <>
                  <dt>{locale === "en" ? "Ticker" : "Mã"}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {post.symbols.map((s) => (
                      <Link key={s} href={href(`/ma/${s}`)} className="b-tick">
                        {s}
                      </Link>
                    ))}
                  </dd>
                </>
              )}
              {rows.map((r, i) =>
                r.label ? (
                  <div key={i} className="contents">
                    <dt>{r.label}</dt>
                    <dd>{r.text}</dd>
                  </div>
                ) : (
                  <dd key={i} className="full">
                    {r.text}
                  </dd>
                ),
              )}
            </dl>
          </section>
        )}
        <div lang="vi">
          <PostBody doc={post.content} />
        </div>
        <p className="b-disc" style={{ marginTop: 40 }}>
          {t.post.disclaimer}
        </p>
        {(post.symbols.length > 0 || post.tags.length > 0) && (
          <div className="b-chips" style={{ marginBottom: 36 }}>
            {post.symbols.map((s) => (
              <Link key={s} href={href(`/ma/${s}`)} className="b-tick">
                {s}
              </Link>
            ))}
            {post.tags.map((tag, i) => (
              <Link key={tag} href={href(`/chu-de/${post.tag_slugs[i]}`)} className="b-chip">
                {tag}
              </Link>
            ))}
          </div>
        )}
        <div className="b-box">
          <Link href={href(AUTHOR_HREF)} aria-label={t.author.name}>
            <Image src={AVATAR} alt="" width={64} height={64} className="b-avatar" />
          </Link>
          <div>
            <Link href={href(AUTHOR_HREF)}>
              <h5>{t.author.name}</h5>
            </Link>
            <p>{t.author.role}</p>
            <Link href={href("/tu-van#lien-he")} style={{ fontSize: 14, color: "var(--b-g)", fontWeight: 500 }}>
              {t.post.talk}
            </Link>
          </div>
        </div>
        <div className="b-zl">
          <Icon name="chat" size={18} />
          {t.post.zaloLine}
          <a href={zalo} target="_blank" rel="noreferrer" style={{ color: "var(--b-g)", fontWeight: 600, marginLeft: "auto" }}>
            {t.post.join}
          </a>
        </div>
      </article>
      {related.length > 0 && (
        <section className="b-rel">
          <div className="in">
            <h3>{t.post.related}</h3>
            <RelatedPosts
              show={RELATED_SHOWN}
              posts={related.map((p) => ({
                id: p.id,
                href: href(`/bai-viet/${p.slug}`),
                title: p.title,
                meta: `${categoryLabel(p.category, locale)} · ${p.reading_minutes} ${t.card.min}`,
                cover: p.cover_url,
              }))}
            />
          </div>
        </section>
      )}
      </main>
      <aside className="b-tocol">
        <Toc items={toc} title={t.post.toc} />
      </aside>
      <BlogFooter locale={locale} t={t} />
      </div>
    </BlogShell>
  );
}
