"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLinkStatus } from "next/link";
import PostListSkeleton from "./PostListSkeleton";

/** Trang đã tải sẵn thì mở trong vài chục ms; chờ lâu hơn mức này mới hiện hiệu ứng để khỏi nháy. */
const DELAY_MS = 120;

/**
 * Đặt trong <Link>. Trang đích chưa tải xong thì phần nội dung nhấp nháy mờ (CSS .b-wait trong blog.css).
 * `feed`: trang đích là danh sách bài, nên thay nội dung bằng khung bài nhấp nháy.
 */
export default function LinkPending({ feed }: { feed?: boolean }) {
  const { pending } = useLinkStatus();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!pending) return setShow(false);
    const timer = setTimeout(() => setShow(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, [pending]);
  if (!pending || !show) return null;
  const main = feed && document.querySelector(".b-main");
  if (!main) return <i className="b-wait" hidden />;
  return createPortal(
    <div className="b-wait-feed">
      <PostListSkeleton />
    </div>,
    main,
  );
}
