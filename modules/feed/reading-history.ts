import type { ReadEntry } from "./feed.ranking";

/** Nơi lưu các bài một người đã đọc. Có tài khoản người đọc thì thêm một class lưu ở DB, phần còn lại không đổi. */
export interface ReadingHistory {
  list(): ReadEntry[];
  add(entry: ReadEntry): void;
}

/** RootDocument cũng đọc khoá này trước khi trang hiện, để biết có phải xếp lại danh sách không. */
export const HISTORY_KEY = "blog-read";
/** Giữ các bài đọc gần nhất, khoảng 100 KB là nhiều nhất. */
const MAX_ENTRIES = 500;

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const isEntry = (v: unknown): v is ReadEntry => {
  const e = v as Partial<ReadEntry> | null;
  return !!e && typeof e === "object" && Number.isSafeInteger(e.id) && Number.isFinite(e.at) && typeof e.category === "string" && isStrings(e.symbols) && isStrings(e.tag_slugs);
};

/** Khách chưa có tài khoản: lưu trên chính trình duyệt của họ, không gửi về server. Trình duyệt chặn lưu thì coi như chưa đọc gì. */
export class BrowserReadingHistory implements ReadingHistory {
  list(): ReadEntry[] {
    try {
      const rows: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
      return Array.isArray(rows) ? rows.filter(isEntry) : [];
    } catch {
      return [];
    }
  }

  /** Đọc lại một bài thì tính lần đọc mới nhất. */
  add({ id, at, category, symbols, tag_slugs }: ReadEntry) {
    const rows = [...this.list().filter((r) => r.id !== id), { id, at, category, symbols, tag_slugs }];
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(rows.slice(-MAX_ENTRIES)));
    } catch {}
  }
}

export const readingHistory: ReadingHistory = new BrowserReadingHistory();
