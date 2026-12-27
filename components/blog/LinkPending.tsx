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
    // Giữ chiều cao trang khi khung bài thay danh sách dài: trang ngắn lại sẽ làm mất chỗ đang đọc khi bấm Quay lại.
    const main = feed ? document.querySelector<HTMLElement>(".b-main") : null;
    const timer = setTimeout(() => {
      if (main) main.style.minHeight = `${main.offsetHeight}px`;
      setShow(true);
    }, DELAY_MS);
    return () => {
      clearTimeout(timer);
      if (main) main.style.minHeight = "";
    };
  }, [pending, feed]);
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
