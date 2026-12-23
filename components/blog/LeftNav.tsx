"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";
import { useIsAdmin } from "./useIsAdmin";
import { localizeHref, stripLocale, type Locale } from "@/lib/i18n/locale";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";

// Cột menu trái (và ngăn kéo trên điện thoại). Không có mục "Về Tuyển": bấm tên/ảnh tác giả để sang /tuyen.
export default function LeftNav({ locale, t }: { locale: Locale; t: BlogDictionary["nav"] }) {
  const path = stripLocale(usePathname());
  const admin = useIsAdmin();
  const items: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
    { href: "/", label: t.home, icon: "home", match: (p) => p === "/" || p === "/noi-bat" || p.startsWith("/chuyen-muc") },
    { href: "/chu-de", label: t.topics, icon: "hash", match: (p) => p.startsWith("/chu-de") },
    { href: "/ma", label: t.symbols, icon: "chart", match: (p) => p === "/ma" || p.startsWith("/ma/") },
    { href: "/tu-van", label: t.advisory, icon: "chat", match: () => false },
  ];
  return (
    <nav aria-label={t.label}>
      {items.map((i) => (
        <Link key={i.href} href={localizeHref(i.href, locale)} aria-current={i.match(path) ? "page" : undefined}>
          <Icon name={i.icon} />
          {i.label}
        </Link>
      ))}
      {admin && (
        <>
          <hr />
          <div className="cap">{t.admin}</div>
          <Link href="/bai-cua-toi" aria-current={path === "/bai-cua-toi" ? "page" : undefined}>
            <Icon name="file" />
            {t.myPosts}
          </Link>
          <Link href="/admin">
            <Icon name="grid" />
            {t.adminHome}
          </Link>
        </>
      )}
    </nav>
  );
}
