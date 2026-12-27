"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useIsAdmin } from "./useIsAdmin";
import { useMenu } from "./useMenu";

/** Nút liên hệ chỉ dành cho khách; chủ trang xem trang mình thì ẩn. */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  return useIsAdmin() ? null : children;
}

type MenuText = { more: string; edit: string; share: string; copied: string; portfolio: string };

/** Nút ⋯ cạnh tên: chia sẻ, xem portfolio; chủ trang có thêm Sửa hồ sơ. */
export function AuthorMenu({ url, title, t }: { url: string; title: string; t: MenuText }) {
  const admin = useIsAdmin();
  const { open, setOpen, box } = useMenu();
  const [done, setDone] = useState(false);
  // Điện thoại mở bảng chia sẻ của máy; máy tính chép link.
  const share = async () => {
    setOpen(false);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {}
  };
  return (
    <div className="st-menu" ref={box}>
      <span role="status" className="au-copied">
        {done && t.copied}
      </span>
      <button type="button" className="b-iconbtn" aria-label={t.more} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="more" />
      </button>
      {open && (
        <div className="pop" role="menu">
          {admin && (
            <Link href="/quan-ly-blog/ho-so" role="menuitem">
              {t.edit}
            </Link>
          )}
          <button type="button" role="menuitem" onClick={share}>
            {t.share}
          </button>
          <Link href="/tuyen" role="menuitem">
            {t.portfolio}
          </Link>
        </div>
      )}
    </div>
  );
}
