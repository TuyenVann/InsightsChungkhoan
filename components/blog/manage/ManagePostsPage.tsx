import Link from "next/link";
import ManageFrame, { ManageError } from "./ManageFrame";
import StoryList from "./StoryList";
import type { ManageRow, ManageTab } from "./manage.types";
import { compact, postDate } from "../format";
import { isLive, type PostSummary } from "@/modules/posts/post.types";

/** "vừa xong", "5 phút trước", "3 ngày trước"... */
function ago(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 1) return "vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} ngày trước` : postDate(iso, "vi");
}

const dateTime = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });

function toRow(p: PostSummary, week: Map<number, number> | null, now: number): ManageRow {
  const state: ManageTab = p.status === "draft" ? "nhap" : isLive(p, now) ? "da-dang" : "hen-gio";
  const meta = [`${p.reading_minutes} phút đọc`];
  if (state === "nhap") meta.push(`Sửa ${ago(p.updated_at, now)}`);
  if (state === "hen-gio") meta.push(`Đăng lúc ${dateTime.format(new Date(p.published_at!))}`);
  if (state === "da-dang") {
    const inWeek = week?.get(p.id) ?? 0;
    meta.push(`Đăng ${postDate(p.published_at, "vi")}`, `${compact(p.views, "vi")} lượt xem${inWeek ? ` (${compact(inWeek, "vi")} trong 7 ngày)` : ""}`);
    if (p.featured) meta.push("Đang ghim");
  }
  return {
    id: p.id,
    slug: p.slug,
    title: p.title || "Bài chưa có tiêu đề",
    cover: p.cover_url,
    state,
    symbols: p.symbols,
    featured: p.featured,
    meta: meta.join(" · "),
  };
}

type Props = { posts: PostSummary[]; week: Map<number, number> | null; tab: ManageTab; error?: string; now: number };

/** Trang Bài viết: bản nháp, bài hẹn giờ và bài đã đăng của tác giả. */
export default function ManagePostsPage({ posts, week, tab, error, now }: Props) {
  return (
    <ManageFrame
      title="Bài viết"
      action={
        <Link href="/viet-bai" className="b-btn line">
          Viết bài mới
        </Link>
      }
    >
      {error ? <ManageError>{error}</ManageError> : <StoryList rows={posts.map((p) => toRow(p, week, now))} initialTab={tab} />}
    </ManageFrame>
  );
}
