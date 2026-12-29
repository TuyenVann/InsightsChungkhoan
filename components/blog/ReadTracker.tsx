"use client";
import { useEffect } from "react";
import type { ReadEntry } from "@/modules/feed/feed.ranking";
import { readingHistory } from "@/modules/feed/reading-history";

/** Ở lại đủ lâu thì tính là đã đọc, chỉ đếm lúc tab đang mở trước mặt. */
const DWELL_SECONDS = 10;

/** Ghi nhớ bài đã đọc: kéo quá nửa bài hoặc ở lại 10 giây. Mở ra rồi thoát ngay thì không tính. */
export default function ReadTracker({ post }: { post: Omit<ReadEntry, "at"> }) {
  useEffect(() => {
    let seconds = 0;
    const stop = () => {
      clearInterval(timer);
      removeEventListener("scroll", onScroll);
    };
    const done = () => {
      stop();
      readingHistory.add({ ...post, at: Date.now() });
    };
    const onScroll = () => {
      const box = document.querySelector(".b-article")?.getBoundingClientRect();
      if (box && box.top + box.height / 2 <= innerHeight / 2) done();
    };
    const timer = setInterval(() => document.visibilityState === "visible" && ++seconds >= DWELL_SECONDS && done(), 1000);
    addEventListener("scroll", onScroll, { passive: true });
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id]);
  return null;
}
