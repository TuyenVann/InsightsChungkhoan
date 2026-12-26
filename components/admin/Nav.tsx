"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/quan-ly-blog", label: "Bài viết ↗" },
  { href: "/admin/noi-dung", label: "Nội dung trang" },
  { href: "/admin/khoanh-khac", label: "Khoảnh khắc" },
  { href: "/admin/dang-ky", label: "Khách đăng ký" },
];

export default function Nav({ newCount }: { newCount: number }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {items.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className="a-nav" aria-current={active ? "page" : undefined}>
            {i.label}
            {i.href === "/admin/dang-ky" && newCount > 0 && (
              <span className={`a-pill ml-auto ${active ? "bg-white/25" : "bg-accent text-white"}`}>{newCount}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
