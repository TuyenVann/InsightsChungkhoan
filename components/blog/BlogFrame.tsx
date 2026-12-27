import Link from "next/link";
import BlogHeader from "./BlogHeader";
import LeftNav from "./LeftNav";
import Sidebar from "./Sidebar";
import { getPublicContentService } from "@/lib/container";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";
import { getBlogText } from "@/lib/i18n/blog-text";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { sans, serif4 } from "./fonts";
import "./blog.css";

/** Lớp ngoài của mọi trang blog: font, màu nền trắng/tối riêng của blog. */
export function BlogShell({ children }: { children: React.ReactNode }) {
  return <div className={`blog ${sans.variable} ${serif4.variable}`}>{children}</div>;
}

/** Link nhóm Zalo do Tuyển sửa trong Admin (Link đăng ký). */
export async function zaloLink(locale: Locale) {
  return (await getPublicContentService().getSiteContent(locale)).links.zaloGroup;
}

export function BlogFooter({ locale, t }: { locale: Locale; t: BlogDictionary }) {
  const href = (p: string) => localizeHref(p, locale);
  return (
    <footer className="b-footer">
      <span>© {new Date().getFullYear()} {t.brand}. {t.footer.rights}</span>
      <Link href={href("/tuyen")}>{t.footer.about}</Link>
      <Link href={href("/tu-van")}>{t.footer.advisory}</Link>
      <a href="/rss.xml">{t.footer.rss}</a>
      <span>{t.footer.disclaimer}</span>
    </footer>
  );
}

type FrameProps = { locale: Locale; children: React.ReactNode; search?: string; sidebar?: boolean; banner?: React.ReactNode; aside?: React.ReactNode };

/** Trang danh sách kiểu ba cột: menu trái · nội dung · cột phải. `aside` thay cột phải mặc định, `banner` nằm trên cùng phần nội dung. */
export default async function BlogFrame({ locale, children, search, sidebar = true, banner, aside }: FrameProps) {
  const t = await getBlogText(locale);
  const zalo = await zaloLink(locale);
  const nav = <LeftNav locale={locale} t={t.nav} />;
  return (
    <BlogShell>
      <BlogHeader locale={locale} t={{ ...t.header, toggle: t.nav.toggle }} zaloHref={zalo} nav={nav} search={search} />
      <div className={`b-shell ${sidebar ? "" : "no-right"} ${banner ? "has-banner" : ""}`}>
        <div className="b-left">{nav}</div>
        {banner}
        <main className="b-main">{children}</main>
        {sidebar && <div className="b-side">{aside ?? <Sidebar locale={locale} t={t} zaloHref={zalo} />}</div>}
        <BlogFooter locale={locale} t={t} />
      </div>
    </BlogShell>
  );
}
