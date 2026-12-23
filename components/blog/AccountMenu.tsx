"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/actions/admin";
import { AVATAR_SRC } from "./avatar";
import { markSignedOut } from "./useIsAdmin";

/** Ảnh đại diện góc phải khi đã đăng nhập: Bài của tôi, Trang quản lý, Đăng xuất. Chưa đăng nhập: link "Đăng nhập" nhỏ. */
export default function AccountMenu({ admin }: { admin: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  if (!admin)
    return (
      <Link href={`/dang-nhap?next=${encodeURIComponent(pathname)}`} className="b-btn plain sm hide-sm">
        Đăng nhập
      </Link>
    );
  return (
    <div className="st-menu" ref={box}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Tài khoản" aria-expanded={open} className="block rounded-full">
        <Image src={AVATAR_SRC} alt="" width={32} height={32} className="b-avatar" />
      </button>
      {open && (
        <div className="pop" role="menu">
          <Link href="/bai-cua-toi" role="menuitem">Bài của tôi</Link>
          <Link href="/viet-bai" role="menuitem">Viết bài</Link>
          <Link href="/admin" role="menuitem">Trang quản lý</Link>
          <form action={signOut} onSubmit={markSignedOut}>
            <button role="menuitem">Đăng xuất</button>
          </form>
        </div>
      )}
    </div>
  );
}
