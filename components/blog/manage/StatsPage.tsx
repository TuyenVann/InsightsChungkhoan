import Link from "next/link";
import ManageFrame, { ManageError } from "./ManageFrame";
import ViewsChart from "./ViewsChart";
import { postDate } from "../format";
import { STATS_RANGES, type BlogStats, type Breakdown, type StatsRange } from "@/modules/posts/post.stats";

const num = (n: number) => n.toLocaleString("vi-VN");
const TOP_POSTS = 10;
const TOP_SYMBOLS = 8;

function change(s: BlogStats) {
  if (s.changePct === null) return "";
  if (s.changePct === 0) return `, bằng ${s.range} ngày trước đó`;
  return `, ${s.changePct > 0 ? "tăng" : "giảm"} ${Math.abs(s.changePct)}% so với ${s.range} ngày trước đó`;
}

function Bars({ title, rows }: { title: string; rows: Breakdown[] }) {
  if (rows.length === 0) return null;
  const max = rows[0].views;
  return (
    <section className="mg-bars">
      <h2>{title}</h2>
      <dl>
        {rows.map((r) => (
          <div key={r.key}>
            <dt>{r.label}</dt>
            <dd>{num(r.views)}</dd>
            <i aria-hidden="true" style={{ width: `${(r.views / max) * 100}%` }} />
          </div>
        ))}
      </dl>
    </section>
  );
}

function Overview({ stats }: { stats: BlogStats }) {
  const from = stats.daily[0].day;
  if (stats.total === 0)
    return (
      <div className="b-empty">
        <b>Chưa có lượt xem trong {stats.range} ngày qua</b>
        Số liệu sẽ hiện khi có người đọc bài.
      </div>
    );
  return (
    <>
      <p className="mg-total">
        <strong>{num(stats.total)}</strong> lượt xem trong {stats.range} ngày{change(stats)}
      </p>
      <ViewsChart daily={stats.daily} />
      {stats.trackedFrom && stats.trackedFrom > from && (
        <p className="mg-sub">Blog bắt đầu đếm lượt xem theo ngày từ {postDate(stats.trackedFrom, "vi")}, nên trước đó để trống.</p>
      )}
      <div className="mg-cols">
        <section>
          <h2>Bài được đọc nhiều</h2>
          <table className="mg-table">
            <thead>
              <tr>
                <th scope="col">Bài viết</th>
                <th scope="col" className="num">Trong kỳ</th>
                <th scope="col" className="num">Tổng</th>
              </tr>
            </thead>
            <tbody>
              {stats.posts.slice(0, TOP_POSTS).map(({ post, views }) => (
                <tr key={post.id}>
                  <th scope="row">
                    <Link href={`/viet-bai/${post.id}`} className="mg-title">
                      {post.title || "Bài chưa có tiêu đề"}
                    </Link>
                    <div className="mg-sub">{post.status === "published" ? `Đăng ${postDate(post.published_at, "vi")}` : "Đã gỡ về bản nháp"}</div>
                  </th>
                  <td className="num">{num(views)}</td>
                  <td className="num">{num(post.views)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div>
          <Bars title="Theo chuyên mục" rows={stats.categories} />
          <Bars title="Theo mã cổ phiếu" rows={stats.symbols.slice(0, TOP_SYMBOLS)} />
        </div>
      </div>
    </>
  );
}

/** Trang Thống kê: lượt xem theo ngày, bài đọc nhiều, chuyên mục và mã được quan tâm. */
export default function StatsPage({ range, stats, error }: { range: StatsRange; stats?: BlogStats; error?: string }) {
  return (
    <ManageFrame title="Thống kê">
      <nav className="mg-pills" aria-label="Khoảng thời gian">
        {STATS_RANGES.map((r) => (
          <Link key={r} href={`/quan-ly-blog/thong-ke?ngay=${r}`} className="mg-pill" aria-current={r === range ? "page" : undefined} scroll={false}>
            {r} ngày
          </Link>
        ))}
      </nav>
      {error ? <ManageError>{error}</ManageError> : stats && <Overview stats={stats} />}
    </ManageFrame>
  );
}
