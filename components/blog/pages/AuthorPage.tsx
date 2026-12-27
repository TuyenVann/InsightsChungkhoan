import Image from "next/image";
import Link from "next/link";
import BlogFrame, { zaloLink } from "../BlogFrame";
import Icon from "../Icon";
import { AuthorMenu, GuestOnly } from "../AuthorClient";
import { AUTHOR_HREF, AVATAR_SRC } from "../avatar";
import { PostList } from "../PostCard";
import TabInk from "../TabInk";
import PostFeed from "../PostFeed";
import { getPublicPostService } from "@/lib/container";
import { getBlogDictionary } from "@/lib/i18n/blog-dictionary";
import { getBlogText } from "@/lib/i18n/blog-text";
import { absoluteUrl } from "@/lib/site-url";
import type { Author } from "@/modules/authors/author.types";
import "./author.css";

export type AuthorTab = "posts" | "about";

function Cover({ url }: { url: string }) {
  return (
    <div className="au-cover">
      <Image src={url} alt="" fill sizes="(max-width: 800px) 100vw, calc(100vw - 240px)" priority />
    </div>
  );
}

/** Trang tác giả công khai: ảnh bìa (nếu có), tên, tab Trang chủ (bài ghim trước) và Giới thiệu. */
export default async function AuthorPage({ author, tab }: { author: Author; tab: AuthorTab }) {
  const t = await getBlogText("vi");
  const a = t.authorPage;
  const zalo = await zaloLink("vi");
  const tabs = [
    { key: "posts", href: AUTHOR_HREF, label: a.posts },
    { key: "about", href: `${AUTHOR_HREF}/gioi-thieu`, label: a.about },
  ];
  return (
    <BlogFrame locale="vi" banner={author.cover_url && <Cover url={author.cover_url} />} aside={<Aside author={author} tab={tab} />}>
      <header className="au-head">
        <Image src={AVATAR_SRC} alt="" width={88} height={88} className="b-avatar" priority />
        <div className="who">
          <h1>{t.author.name}</h1>
          <p>{t.author.role}</p>
        </div>
        <AuthorMenu url={absoluteUrl(AUTHOR_HREF)} title={t.author.name} t={{ ...a, more: t.card.more, copied: t.post.copied }} />
      </header>
      <GuestOnly>
        <div className="au-cta">
          <Link href="/tu-van#lien-he" className="b-btn solid">
            {a.talk}
          </Link>
          <a href={zalo} target="_blank" rel="noreferrer" className="b-btn line">
            {a.zalo}
          </a>
        </div>
      </GuestOnly>
      <nav className="b-tabs au-tabs" aria-label={a.label}>
        {tabs.map((x) => (
          <Link key={x.key} href={x.href} scroll={false} aria-current={x.key === tab ? "page" : undefined}>
            {x.label}
          </Link>
        ))}
        <TabInk group="author" active={tab} />
      </nav>
      {tab === "posts" ? <Posts /> : <About author={author} />}
    </BlogFrame>
  );
}

async function Posts() {
  const t = await getBlogText("vi");
  const service = getPublicPostService();
  const [pinned, latest] = await Promise.all([service.list({ featured: true, limit: 3 }), service.firstPage()]);
  const top = pinned.map((p) => p.id);
  if (top.length === 0) return <PostFeed page={latest} query={{}} locale="vi" t={t} />;
  return (
    <>
      <h2 className="au-group">
        <Icon name="pin" size={16} />
        {t.authorPage.pinned}
      </h2>
      <PostList posts={pinned.map((p) => ({ ...p, featured: false }))} locale="vi" t={t} />
      {(latest.more || latest.posts.some((p) => !top.includes(p.id))) && (
        <>
          <h2 className="au-group">{t.authorPage.latest}</h2>
          <PostFeed page={latest} query={{}} exclude={top} locale="vi" t={t} />
        </>
      )}
    </>
  );
}

function About({ author }: { author: Author }) {
  const a = getBlogDictionary("vi").authorPage;
  return (
    <div className="au-about">
      {author.about.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <ul aria-label={a.links}>
        {author.links.map((l) => (
          <li key={l.label + l.url}>
            <a href={l.url} target="_blank" rel="noreferrer me">
              {l.label}
            </a>
          </li>
        ))}
        <li>
          <Link href="/tuyen">{a.portfolio}</Link>
        </li>
      </ul>
    </div>
  );
}

/** Cột phải trên máy tính. Ở tab Giới thiệu phần chữ đã nằm giữa trang nên chỉ còn chủ đề. */
async function Aside({ author, tab }: { author: Author; tab: AuthorTab }) {
  const t = getBlogDictionary("vi");
  const { symbols, tags } = await getPublicPostService().facets();
  return (
    <aside className="b-right au-side">
      {tab === "posts" && author.intro && (
        <section className="b-sec intro">
          <h3>{t.authorPage.about}</h3>
          <p>{author.intro}</p>
          <Link href={`${AUTHOR_HREF}/gioi-thieu`} className="b-more">
            {t.authorPage.readMore}
          </Link>
        </section>
      )}
      {symbols.length > 0 && (
        <section className="b-sec">
          <h3>{t.nav.symbols}</h3>
          <div className="b-chips">
            {symbols.slice(0, 12).map((s) => (
              <Link key={s.slug} href={`/ma/${s.slug}`} className="b-tick">
                {s.label}
              </Link>
            ))}
          </div>
        </section>
      )}
      {tags.length > 0 && (
        <section className="b-sec">
          <h3>{t.side.topics}</h3>
          <div className="b-chips">
            {tags.slice(0, 10).map((f) => (
              <Link key={f.slug} href={`/chu-de/${f.slug}`} className="b-chip">
                {f.label}
              </Link>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
