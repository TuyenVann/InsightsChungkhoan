import { categoryLabel, type PostSummary } from "./post.types";

// Phép tính của trang Thống kê. File thuần (không đọc DB, không React) nên kiểm thử và dùng lại dễ.

/** Lượt xem của một bài trong một ngày (giờ Việt Nam), bảng post_views_daily. */
export type ViewDay = { post_id: number; day: string; views: number };

export const STATS_RANGES = [7, 30, 90] as const;
export type StatsRange = (typeof STATS_RANGES)[number];

export type Breakdown = { key: string; label: string; views: number };
export type BlogStats = {
  range: StatsRange;
  total: number;
  /** Chênh lệch so với kỳ liền trước (%), null khi kỳ trước chưa đủ dữ liệu để so. */
  changePct: number | null;
  /** Mỗi ngày trong kỳ, đủ cả ngày không có lượt xem. */
  daily: { day: string; views: number }[];
  posts: { post: PostSummary; views: number }[];
  categories: Breakdown[];
  symbols: Breakdown[];
  /** Ngày đầu tiên có số liệu, null khi chưa có lượt xem nào. */
  trackedFrom: string | null;
};

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

/** Ngày theo giờ Việt Nam: "2026-12-24". */
export const vnDay = (now: number) => new Date(now + VN_OFFSET_MS).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10);

/** Tổng lượt xem mỗi bài kể từ `from` (tính cả ngày đó). */
export function viewsByPost(rows: ViewDay[], from: string): Map<number, number> {
  const out = new Map<number, number>();
  for (const r of rows) if (r.day >= from) out.set(r.post_id, (out.get(r.post_id) ?? 0) + r.views);
  return out;
}

const ranked = (m: Map<string, Breakdown>) => [...m.values()].sort((a, b) => b.views - a.views || a.label.localeCompare(b.label, "vi"));
const add = (m: Map<string, Breakdown>, key: string, label: string, views: number) =>
  m.set(key, { key, label, views: (m.get(key)?.views ?? 0) + views });

/** `rows` cần có từ đầu kỳ trước (2 × range ngày) tới hôm nay. */
export function buildStats(posts: PostSummary[], rows: ViewDay[], range: StatsRange, today: string, trackedFrom: string | null): BlogStats {
  const from = addDays(today, 1 - range);
  const prevFrom = addDays(from, -range);
  const perDay = new Map<string, number>();
  let prev = 0;
  for (const r of rows) {
    if (r.day >= from) perDay.set(r.day, (perDay.get(r.day) ?? 0) + r.views);
    else if (r.day >= prevFrom) prev += r.views;
  }
  const daily = Array.from({ length: range }, (_, i) => {
    const day = addDays(from, i);
    return { day, views: perDay.get(day) ?? 0 };
  });
  const total = daily.reduce((n, d) => n + d.views, 0);

  const views = viewsByPost(rows, from);
  const read = posts.flatMap((post) => (views.has(post.id) ? [{ post, views: views.get(post.id)! }] : [])).sort((a, b) => b.views - a.views);
  const categories = new Map<string, Breakdown>();
  const symbols = new Map<string, Breakdown>();
  for (const { post, views: v } of read) {
    add(categories, post.category, categoryLabel(post.category), v);
    // Bài gắn nhiều mã được tính cho từng mã.
    for (const s of post.symbols) add(symbols, s, s, v);
  }

  const comparable = prev > 0 && trackedFrom !== null && trackedFrom <= prevFrom;
  return {
    range,
    total,
    changePct: comparable ? Math.round((total / prev - 1) * 100) : null,
    daily,
    posts: read,
    categories: ranked(categories),
    symbols: ranked(symbols),
    trackedFrom,
  };
}
