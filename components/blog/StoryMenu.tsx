"use client";
import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { useMenu } from "./useMenu";
import type { ActionResult } from "@/lib/actions/admin";
import { deletePost, duplicatePost, pinPost, unpublishPost } from "@/lib/actions/posts";

/** Nút ⋯ của một bài trong trang Bài viết: Sửa, Xem, Ghim, Nhân bản, Gỡ về nháp, Xoá. */
export default function StoryMenu({ id, slug, live, published, featured }: { id: number; slug: string; live: boolean; published: boolean; featured: boolean }) {
  const { open, setOpen, box } = useMenu();
  const [pending, start] = useTransition();
  const router = useRouter();
  /** `ask`: câu hỏi xác nhận, chỉ cần cho việc ảnh hưởng tới người đọc hoặc không lấy lại được. */
  const run = (fn: () => Promise<ActionResult>, ask?: string) => {
    setOpen(false);
    if (ask && !window.confirm(ask)) return;
    start(async () => {
      const r = await fn().catch((): ActionResult => ({ ok: false, message: "Mất kết nối, bạn thử lại nhé." }));
      if (!r.ok) window.alert(r.message);
      // Giữ trạng thái chờ tới khi danh sách mới hiện ra, để bài không sáng lại rồi mới biến mất.
      start(() => router.refresh());
    });
  };
  return (
    <div className="st-menu" ref={box} aria-busy={pending}>
      <span role="status" className="sr-only">
        {pending && "Đang xử lý…"}
      </span>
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
          {live && (
            <button type="button" role="menuitem" onClick={() => run(() => pinPost(id, !featured))}>
              {featured ? "Bỏ ghim" : "Ghim vào Tuyển chọn"}
            </button>
          )}
          <button type="button" role="menuitem" onClick={() => run(() => duplicatePost(id))}>
            Nhân bản thành nháp
          </button>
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
