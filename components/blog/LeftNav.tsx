"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";
import { AUTHOR_HREF } from "./avatar";
import LinkPending from "./LinkPending";
import { useIsAdmin } from "./useIsAdmin";
import { localizeHref, stripLocale, type Locale } from "@/lib/i18n/locale";
import type { BlogDictionary } from "@/lib/i18n/blog-dictionary";

type Item = { href: string; label: string; icon: IconName; match: (p: string) => boolean };

// Cột menu trái (và ngăn kéo trên điện thoại). Không có mục "Về Tuyển": bấm tên/ảnh tác giả để sang trang tác giả.
export default function LeftNav({ locale, t }: { locale: Locale; t: BlogDictionary["nav"] }) {
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const admin = useIsAdmin();
  const items: Item[] = [
    { href: "/", label: t.home, icon: "home", match: (p) => p === "/" || p === "/noi-bat" || p.startsWith("/chuyen-muc") },
    { href: "/chu-de", label: t.topics, icon: "hash", match: (p) => p.startsWith("/chu-de") },
    { href: "/ma", label: t.symbols, icon: "chart", match: (p) => p === "/ma" || p.startsWith("/ma/") },
    { href: "/tu-van", label: t.advisory, icon: "chat", match: () => false },
  ];
  // Của chủ blog, mỗi việc một trang.
  const mine: Item[] = [
    { href: AUTHOR_HREF, label: t.profile, icon: "user", match: (p) => p.startsWith(AUTHOR_HREF) || p === "/quan-ly-blog/ho-so" },
    { href: "/quan-ly-blog", label: t.stories, icon: "file", match: (p) => p === "/quan-ly-blog" },
    { href: "/quan-ly-blog/thong-ke", label: t.stats, icon: "bars", match: (p) => p === "/quan-ly-blog/thong-ke" },
  ];
  const link = (i: Item) => (
    <Link key={i.href} href={localizeHref(i.href, locale)} aria-current={i.match(path) ? "page" : undefined}>
      <Icon name={i.icon} />
      {i.label}
      <LinkPending feed={i.href === "/"} />
    </Link>
  );
  return (
    <nav aria-label={t.label}>
      {items.map(link)}
      {!admin && (
        // Màn hình rộng đã có nút Đăng nhập ở đầu trang, nên mục này chỉ có trong ngăn kéo điện thoại.
        <div className="b-only-sm">
          <hr />
          <Link href={`/dang-nhap?next=${encodeURIComponent(pathname)}`}>
            <Icon name="user" />
            {t.login}
          </Link>
        </div>
      )}
      {admin && (
        <>
          <hr />
          {mine.map(link)}
        </>
      )}
    </nav>
  );
}
