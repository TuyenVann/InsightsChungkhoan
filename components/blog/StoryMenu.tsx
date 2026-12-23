"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { deletePost, unpublishPost } from "@/lib/actions/posts";

/** Nút ⋯ của một bài trong "Bài của tôi": Sửa, Xem, Gỡ về nháp, Xoá. */
export default function StoryMenu({ id, slug, live, published }: { id: number; slug: string; live: boolean; published: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const run = (fn: () => Promise<{ ok: boolean; message: string }>, ask: string) => {
    setOpen(false);
    if (!window.confirm(ask)) return;
    start(async () => {
      const r = await fn();
      if (!r.ok) window.alert(r.message);
      router.refresh();
    });
  };
  return (
    <div className="st-menu" ref={box}>
      <button type="button" className="b-iconbtn" aria-label="Tuỳ chọn" aria-expanded={open} disabled={pending} onClick={() => setOpen((o) => !o)}>
        <Icon name="more" />
      </button>
      {open && (
        <div className="pop" role="menu">
          <Link href={`/viet-bai/${id}`} role="menuitem">
            Sửa bài
          </Link>
          {live && (
            <a href={`/bai-viet/${slug}`} target="_blank" rel="noreferrer" role="menuitem">
              Xem trên blog ↗
            </a>
          )}
          {published && (
            <button type="button" role="menuitem" onClick={() => run(() => unpublishPost(id), "Gỡ bài này về bản nháp? Khách sẽ không xem được nữa.")}>
              Gỡ về bản nháp
            </button>
          )}
          <button type="button" role="menuitem" className="danger" onClick={() => run(() => deletePost(id), "Xoá hẳn bài này? Không khôi phục được.")}>
            Xoá bài
          </button>
        </div>
      )}
    </div>
  );
}
