import Link from "next/link";
import { AuthorMeta } from "./PostCard";
import { postDate } from "./format";
import { getPublicPostService } from "@/lib/container";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";

/** Cột phải: Tuyển chọn (bài ghim), Đọc nhiều, Chủ đề, hộp nhóm Zalo. */
export default async function Sidebar({ locale, t, zaloHref }: { locale: Locale; t: BlogDictionary; zaloHref: string }) {
  const posts = getPublicPostService();
  const [picks, top, facets] = await Promise.all([posts.list({ featured: true, limit: 3 }), posts.list({ orderBy: "views", limit: 3 }), posts.facets()]);
  const href = (p: string) => localizeHref(p, locale);
  return (
    <aside className="b-right">
      {picks.length > 0 && (
        <section className="b-sec">
          <h3>{t.side.picks}</h3>
          {picks.map((p) => (
            <div key={p.id} className="b-pick">
              <AuthorMeta post={p} locale={locale} t={t} />
              <Link href={href(`/bai-viet/${p.slug}`)}>
                <h4>{p.title}</h4>
              </Link>
              <div className="d">{postDate(p.published_at, locale)}</div>
            </div>
          ))}
          <Link href={href("/noi-bat")} className="b-more">
            {t.side.seeAll}
          </Link>
        </section>
      )}
      {top.length > 1 && top[0].views > 0 && (
        <section className="b-sec">
          <h3>{t.side.mostRead}</h3>
          {top.map((p, i) => (
            <Link key={p.id} href={href(`/bai-viet/${p.slug}`)} className="b-rank">
              <span className="n">0{i + 1}</span>
              <span className="t">{p.title}</span>
            </Link>
          ))}
        </section>
      )}
      {facets.tags.length > 0 && (
        <section className="b-sec">
          <h3>{t.side.topics}</h3>
          <div className="b-chips">
            {facets.tags.slice(0, 10).map((f) => (
              <Link key={f.slug} href={href(`/chu-de/${f.slug}`)} className="b-chip">
                {f.label}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="b-zalo">
        <b style={{ fontSize: 15 }}>{t.side.zaloTitle}</b>
        <p>{t.side.zaloText}</p>
        <div className="flex flex-wrap gap-2">
          <a href={zaloHref} target="_blank" rel="noreferrer" className="b-btn green sm">
            {t.side.zaloJoin}
          </a>
          <Link href={href("/tu-van")} className="b-btn line sm">
            {t.side.advisory}
          </Link>
        </div>
      </section>
    </aside>
  );
}
