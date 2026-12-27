// Bộ lọc danh sách bài ở dạng query string cho /api/posts. Trình duyệt ghi, server đọc lại và kiểm tra từng tham số.
import { isCategory, normalizeSymbol, slugify, type PostQuery } from "./post.types";

/** Phần bộ lọc của một danh sách, không kèm vị trí trang. */
export type FeedQuery = Pick<PostQuery, "category" | "symbol" | "tag" | "search" | "orderBy">;

/** Chặn đọc quá sâu bằng tham số tự gõ. */
const MAX_OFFSET = 10_000;

export function feedSearchParams(q: FeedQuery, offset: number): string {
  const p = new URLSearchParams();
  if (q.category) p.set("category", q.category);
  if (q.symbol) p.set("symbol", q.symbol);
  if (q.tag) p.set("tag", q.tag);
  if (q.search) p.set("q", q.search);
  if (q.orderBy === "views") p.set("sort", "views");
  p.set("offset", String(offset));
  return p.toString();
}

/** Trả null khi có tham số không hợp lệ. */
export function parseFeedParams(p: URLSearchParams): { query: FeedQuery; offset: number } | null {
  const [category, symbol, tag, q, sort] = ["category", "symbol", "tag", "q", "sort"].map((k) => p.get(k) ?? undefined);
  const offset = Number(p.get("offset") ?? 0);
  if (!Number.isInteger(offset) || offset < 0 || offset > MAX_OFFSET) return null;
  if (category !== undefined && !isCategory(category)) return null;
  if (symbol !== undefined && (!symbol || normalizeSymbol(symbol) !== symbol)) return null;
  if (tag !== undefined && (!tag || slugify(tag) !== tag)) return null;
  if (q !== undefined && (!q.trim() || q.length > 80)) return null;
  if (sort !== undefined && sort !== "views") return null;
  return { query: { category, symbol, tag, search: q, orderBy: sort }, offset };
}
