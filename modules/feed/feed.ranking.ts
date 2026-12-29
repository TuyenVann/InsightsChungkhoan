// Cách xếp bài theo người đọc. File thuần (không React, không trình duyệt, không DB): server và trình duyệt cùng dùng,
// sau này có tài khoản người đọc thì chỉ đổi nơi lấy lịch sử đọc, công thức giữ nguyên.
import type { PostSummary } from "../posts/post.types";

/** Phần của bài mà việc xếp hạng cần. */
export type Rankable = Pick<PostSummary, "id" | "category" | "symbols" | "tag_slugs" | "published_at" | "featured">;

/** Một bài đã đọc. Giữ kèm mã, tag, chuyên mục để vẫn tính được sở thích khi bài không còn trong danh sách đang xếp. */
export type ReadEntry = Pick<Rankable, "id" | "category" | "symbols" | "tag_slugs"> & { at: number };

const DAY_MS = 86_400_000;
/** Mã nói rõ sở thích nhất, rồi tới tag, rồi chuyên mục. */
const WEIGHT = { symbol: 3, tag: 2, category: 1 };
/** Sở thích và độ mới của bài giảm một nửa sau chừng này ngày. */
const INTEREST_HALF_LIFE = 14;
const FRESH_HALF_LIFE = 7;
/** Hợp sở thích nặng gấp đôi độ mới. */
const INTEREST_BOOST = 2;
/** Khách chưa đọc bài nào: cộng điểm cho bài đọc nhiều và bài ghim. */
const POPULAR_BOOST = 0.4;
const PINNED_BOOST = 0.15;
/** Bài mới nhất chưa đọc luôn nằm trong chừng này bài đầu. */
const NEWEST_WITHIN = 3;

const time = (p: Rankable) => Date.parse(p.published_at ?? "") || 0;
const decay = (ageMs: number, halfLifeDays: number) => 0.5 ** (Math.max(0, ageMs) / DAY_MS / halfLifeDays);
const freshness = (p: Rankable, now: number) => decay(now - time(p), FRESH_HALF_LIFE);
const byNewest = (a: Rankable, b: Rankable) => time(b) - time(a) || b.id - a.id;

function sortByScore<T extends Rankable>(posts: T[], score: (p: T) => number): T[] {
  const scores = new Map(posts.map((p) => [p.id, score(p)]));
  return [...posts].sort((a, b) => scores.get(b.id)! - scores.get(a.id)! || byNewest(a, b));
}

/** Đưa bài mới nhất lên trong nhóm đầu để người đọc không bỏ lỡ. */
function keepNewestNearTop<T extends Rankable>(sorted: T[]): T[] {
  const newest = [...sorted].sort(byNewest)[0];
  if (!newest || sorted.indexOf(newest) < NEWEST_WITHIN) return sorted;
  const rest = sorted.filter((p) => p !== newest);
  return [...rest.slice(0, NEWEST_WITHIN - 1), newest, ...rest.slice(NEWEST_WITHIN - 1)];
}

/** Thứ tự cho khách chưa đọc bài nào: bài mới, bài đọc nhiều (`views`: lượt xem gần đây theo id), bài ghim. */
export function rankForNewcomer<T extends Rankable>(posts: T[], views: Map<number, number>, now: number): T[] {
  const max = Math.max(1, ...views.values());
  const score = (p: T) => freshness(p, now) + (POPULAR_BOOST * (views.get(p.id) ?? 0)) / max + (p.featured ? PINNED_BOOST : 0);
  return keepNewestNearTop(sortByScore(posts, score));
}

/** Mức quan tâm tới từng mã, tag, chuyên mục, cộng dồn từ các bài đã đọc. */
function interests(history: ReadEntry[], now: number) {
  const out = new Map<string, number>();
  const add = (key: string, v: number) => out.set(key, (out.get(key) ?? 0) + v);
  for (const r of history) {
    const w = decay(now - r.at, INTEREST_HALF_LIFE);
    r.symbols.forEach((s) => add(`symbol:${s}`, WEIGHT.symbol * w));
    r.tag_slugs.forEach((s) => add(`tag:${s}`, WEIGHT.tag * w));
    add(`category:${r.category}`, WEIGHT.category * w);
  }
  return out;
}

function split<T extends Rankable>(posts: T[], history: ReadEntry[]) {
  const readAt = new Map(history.map((r) => [r.id, r.at]));
  return { unread: posts.filter((p) => !readAt.has(p.id)), read: posts.filter((p) => readAt.has(p.id)), readAt };
}

/** Tab "Dành cho bạn": bài chưa đọc hợp sở thích lên trước, bài đã đọc xuống cuối (vừa đọc thì nằm cuối cùng). */
export function rankForReader<T extends Rankable>(posts: T[], history: ReadEntry[], now: number): T[] {
  if (history.length === 0) return posts;
  const { unread, read, readAt } = split(posts, history);
  const liked = interests(history, now);
  const match = (p: T) =>
    [...p.symbols.map((s) => `symbol:${s}`), ...p.tag_slugs.map((s) => `tag:${s}`), `category:${p.category}`].reduce((sum, k) => sum + (liked.get(k) ?? 0), 0);
  // Chia cho mức cao nhất để người đọc nhiều hay ít bài đều cân với độ mới như nhau.
  const max = Math.max(...unread.map(match), 0) || 1;
  const sorted = sortByScore(unread, (p) => (INTEREST_BOOST * match(p)) / max + freshness(p, now));
  return [...keepNewestNearTop(sorted), ...read.sort((a, b) => readAt.get(a.id)! - readAt.get(b.id)!)];
}

/** Bài chưa đọc lên trước, giữ nguyên thứ tự sẵn có trong mỗi nhóm. Dùng cho tab chuyên mục và bài liên quan. */
export function unreadFirst<T extends { id: number }>(posts: T[], history: Pick<ReadEntry, "id">[]): T[] {
  const read = new Set(history.map((r) => r.id));
  return [...posts.filter((p) => !read.has(p.id)), ...posts.filter((p) => read.has(p.id))];
}
