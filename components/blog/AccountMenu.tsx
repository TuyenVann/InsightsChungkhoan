"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/actions/admin";
import Icon from "./Icon";
import { AUTHOR_HREF, AVATAR_SRC } from "./avatar";
import { markSignedOut } from "./useIsAdmin";
import { useMenu } from "./useMenu";

/** Ảnh đại diện góc phải khi đã đăng nhập: Trang cá nhân, Bài viết, Thống kê, Viết bài, Đăng xuất. Chưa đăng nhập: link "Đăng nhập" nhỏ, trên điện thoại là nút hình người. */
export default function AccountMenu({ admin }: { admin: boolean }) {
  const { open, setOpen, box } = useMenu();
  const pathname = usePathname();
  if (!admin)
    return (
      <Link href={`/dang-nhap?next=${encodeURIComponent(pathname)}`} className="b-btn plain sm b-login" aria-label="Đăng nhập">
        <span className="b-only-sm">
          <Icon name="user" size={20} />
        </span>
        <span className="hide-sm">Đăng nhập</span>
      </Link>
    );
  return (
    <div className="st-menu" ref={box}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Tài khoản" aria-expanded={open} className="block rounded-full">
        <Image src={AVATAR_SRC} alt="" width={32} height={32} className="b-avatar" />
      </button>
      {open && (
        <div className="pop" role="menu">
          <Link href={AUTHOR_HREF} role="menuitem">Trang cá nhân</Link>
          <Link href="/quan-ly-blog" role="menuitem">Bài viết</Link>
          <Link href="/quan-ly-blog/thong-ke" role="menuitem">Thống kê</Link>
          <Link href="/viet-bai" role="menuitem">Viết bài</Link>
          <form action={signOut} onSubmit={markSignedOut}>
            <button role="menuitem">Đăng xuất</button>
          </form>
        </div>
      )}
    </div>
  );
}
