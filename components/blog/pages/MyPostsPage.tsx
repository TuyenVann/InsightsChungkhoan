import Image from "next/image";
import Link from "next/link";
import BlogFrame from "../BlogFrame";
import Icon from "../Icon";
import StoryMenu from "../StoryMenu";
import { compact, postDate } from "../format";
import type { PostSummary } from "@/modules/posts/post.types";
import { categoryLabel, isLive } from "@/modules/posts/post.types";

export type MyPostsTab = "nhap" | "hen-gio" | "da-dang";
const TABS: { key: MyPostsTab; label: string }[] = [
  { key: "nhap", label: "Bản nháp" },
  { key: "hen-gio", label: "Hẹn giờ" },
  { key: "da-dang", label: "Đã đăng" },
];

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

const hhmm = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));

/** "Bài của tôi": quản lý bài ngay trong giao diện blog, như trang của một tác giả (hiện chỉ Tuyển là tác giả, cũng là admin). */
export default function MyPostsPage({ posts, tab, error, now }: { posts: PostSummary[]; tab: MyPostsTab; error?: string; now: number }) {
  const groups: Record<MyPostsTab, PostSummary[]> = { nhap: [], "hen-gio": [], "da-dang": [] };
  for (const p of posts) groups[p.status === "draft" ? "nhap" : isLive(p, now) ? "da-dang" : "hen-gio"].push(p);
  const list = groups[tab];
  const empty: Record<MyPostsTab, string> = { nhap: "Chưa có bản nháp nào.", "hen-gio": "Chưa có bài hẹn giờ.", "da-dang": "Chưa đăng bài nào." };

  return (
    <BlogFrame locale="vi" sidebar={false}>
      <div className="st-head">
        <h1>Bài của tôi</h1>
        <Link href="/viet-bai" className="b-btn line sm">
          <Icon name="pen" size={16} />
          Viết bài
        </Link>
      </div>
      <nav className="b-tabs" aria-label="Lọc bài">
        {TABS.map((t) => (
          <Link key={t.key} href={t.key === "nhap" ? "/bai-cua-toi" : `/bai-cua-toi?tab=${t.key}`} aria-current={t.key === tab ? "page" : undefined}>
            {t.label} {groups[t.key].length > 0 && <span className="b-mute">&nbsp;{groups[t.key].length}</span>}
          </Link>
        ))}
      </nav>
      {error ? (
        <p className="b-disc" style={{ marginTop: 24, color: "#d64545" }}>
          {error}
        </p>
      ) : list.length === 0 ? (
        <div className="b-empty">
          <b>{empty[tab]}</b>
          <Link href="/viet-bai" className="b-more">
            Viết bài mới →
          </Link>
        </div>
      ) : (
        <>
          <div className="st-cols">
            <span>Mới nhất</span>
            <span>Danh mục</span>
            <span>{tab === "hen-gio" ? "Giờ đăng" : tab === "da-dang" ? "Lượt xem" : "Trạng thái"}</span>
            <span />
          </div>
          {list.map((p) => (
            <div key={p.id} className="st-row">
              <div className="st-main">
                <Link href={`/viet-bai/${p.id}`} className="st-thumb" tabIndex={-1} aria-hidden="true">
                  {p.cover_url ? <Image src={p.cover_url} alt="" fill sizes="80px" /> : <Icon name="file" />}
                </Link>
                <div className="min-w-0">
                  <Link href={`/viet-bai/${p.id}`} className="st-title">
                    {p.title || "Bài chưa có tiêu đề"}
                  </Link>
                  <div className="st-sub">
                    {p.reading_minutes} phút đọc · {tab === "da-dang" ? `Đăng ${postDate(p.published_at, "vi")}` : `Sửa ${ago(p.updated_at, now)}`}
                    {p.featured && " · 📌 Ghim"}
                    {p.symbols.length > 0 && ` · ${p.symbols.join(", ")}`}
                  </div>
                </div>
              </div>
              <span className="st-cell">{categoryLabel(p.category)}</span>
              <span className="st-cell">
                {tab === "hen-gio" ? hhmm(p.published_at!) : tab === "da-dang" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="eye" size={16} />
                    {compact(p.views, "vi")}
                  </span>
                ) : (
                  "Bản nháp"
                )}
              </span>
              <StoryMenu id={p.id} slug={p.slug} live={isLive(p, now)} published={p.status === "published"} />
            </div>
          ))}
        </>
      )}
    </BlogFrame>
  );
}
