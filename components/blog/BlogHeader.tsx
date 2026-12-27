"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import Icon from "./Icon";
import LinkPending from "./LinkPending";
import { useIsAdmin } from "./useIsAdmin";
import AccountMenu from "./AccountMenu";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";

type Props = {
  locale: Locale;
  t: BlogDictionary["header"] & { toggle: string };
  zaloHref: string;
  /** Có cột menu trái: hiện nút ☰ để mở/đóng menu (logo luôn giữ nguyên). */
  nav?: ReactNode;
  search?: string;
};

/** Từ mốc này trở xuống menu trái thu lại, nút ☰ mở ngăn kéo (cùng mốc trong blog.css). */
const NAV_DRAWER = "(max-width: 1240px)";

/** Ghi nhớ trạng thái menu trái (mở/đóng) qua các trang; script trong RootDocument áp lại trước khi trang hiện. */
function toggleDesktopNav() {
  const html = document.documentElement;
  const closed = html.dataset.nav !== "closed";
  if (closed) html.dataset.nav = "closed";
  else delete html.dataset.nav;
  try {
    localStorage.setItem("blog-nav", closed ? "closed" : "open");
  } catch {}
}

export default function BlogHeader({ locale, t, zaloHref, nav, search = "" }: Props) {
  const admin = useIsAdmin();
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();
  useEffect(() => setDrawer(false), [pathname]);

  return (
    <>
      <header className="b-top">
        {nav && (
          <button
            type="button"
            className="b-iconbtn"
            aria-label={t.toggle}
            aria-expanded={drawer || undefined}
            onClick={() => (matchMedia(NAV_DRAWER).matches ? setDrawer((o) => !o) : toggleDesktopNav())}
          >
            <Icon name="menu" size={24} />
          </button>
        )}
        <Link href={localizeHref("/", locale)} className="b-logo" aria-label="Insights Chứng Khoán">
          <Logo variant="full" className="full" />
          <LinkPending feed />
        </Link>
        <form action={localizeHref("/tim", locale)} className="b-search" role="search">
          <Icon name="search" size={18} />
          <input name="q" type="search" defaultValue={search} placeholder={t.search} aria-label={t.search} />
        </form>
        <div className="b-sp" />
        <Link href={localizeHref("/tim", locale)} className="b-iconbtn b-only-sm" aria-label={t.search}>
          <Icon name="search" />
        </Link>
        {admin && (
          <Link href="/viet-bai" className="b-btn solid sm">
            <Icon name="pen" size={18} />
            <span className="hide-sm">{t.write}</span>
          </Link>
        )}
        <span className="hide-sm" style={{ color: "var(--b-mute)" }}>
          <ThemeToggle label={t.theme} />
        </span>
        {!admin && (
          <a href={zaloHref} target="_blank" rel="noreferrer" className="b-btn line sm b-topzalo" aria-label={t.zalo}>
            <span className="hide-sm">{t.zalo}</span>
            <span className="b-only-sm">{t.zaloShort}</span>
          </a>
        )}
        <AccountMenu admin={admin} />
      </header>
      {nav && (
        <div className={`b-drawer ${drawer ? "open" : ""}`} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
          {nav}
        </div>
      )}
    </>
  );
}
