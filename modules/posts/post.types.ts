// Kiểu dữ liệu bài viết blog. Không import zod hay Tiptap để client component dùng được.

export const POST_CATEGORIES = [
  { value: "phan-tich-ma", label: "Phân tích mã", en: "Stock analysis" },
  { value: "kien-thuc", label: "Kiến thức", en: "Knowledge" },
  { value: "nhan-dinh-thi-truong", label: "Nhận định thị trường", en: "Market view" },
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number]["value"];
export const isCategory = (v: unknown): v is PostCategory => POST_CATEGORIES.some((c) => c.value === v);
export const categoryLabel = (v: PostCategory, locale: "vi" | "en" = "vi") => {
  const c = POST_CATEGORIES.find((x) => x.value === v)!;
  return locale === "en" ? c.en : c.label;
};

export type PostStatus = "draft" | "published";

/** Một nút trong tài liệu Tiptap (JSON), cùng hình với JSONContent của Tiptap nhưng không phải import Tiptap. */
export type PostNode = {
  type?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attrs?: Record<string, any>;
  content?: PostNode[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  marks?: { type: string; attrs?: Record<string, any> }[];
  text?: string;
};
export type PostDoc = { type: "doc"; content?: PostNode[] };

/** Một dòng bảng posts. `cover_path` là đường dẫn trong kho ảnh, không phải URL. */
export type PostRecord = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  content: PostDoc;
  cover_path: string | null;
  category: PostCategory;
  symbols: string[];
  tags: string[];
  tag_slugs: string[];
  status: PostStatus;
  published_at: string | null;
  featured: boolean;
  reading_minutes: number;
  views: number;
  created_at: string;
  updated_at: string;
};

/** Thẻ bài trong danh sách: không kèm nội dung để trang chủ nhẹ. */
export type PostSummaryRecord = Omit<PostRecord, "content" | "summary"> & { /** Lượt xem 30 ngày, chỉ có khi xếp theo lượt xem. */ recent_views?: number };
export type PostSummary = PostSummaryRecord & { cover_url: string | null };
export type Post = PostRecord & { cover_url: string | null };

/** Số bài mỗi lần tải ở các danh sách. */
export const FEED_PAGE_SIZE = 10;
/** Số bài mới nhất gửi sẵn cho danh sách xếp theo người đọc; bài cũ hơn tải khi cuộn hết. */
export const READER_FEED_SIZE = 60;
/** Nổi bật và Đọc nhiều tính lượt xem trong chừng này ngày. Đổi thì sửa cả hàm recent_views() trong supabase/schema.sql. */
export const RECENT_VIEW_DAYS = 30;
/** Một trang danh sách; `more`: còn bài phía sau. */
export type PostPage = { posts: PostSummary[]; more: boolean };

/** Phần trình soạn gửi lên khi lưu nháp hoặc đăng. */
export type PostDraft = Pick<PostRecord, "title" | "subtitle" | "summary" | "content" | "cover_path" | "category" | "symbols" | "tags" | "featured"> & {
  slug?: string;
};
export type NewPost = Omit<PostRecord, "id" | "views" | "created_at" | "updated_at">;
export type PostPatch = Partial<NewPost>;

/** Bộ lọc danh sách bài đã đăng. */
export type PostQuery = {
  category?: PostCategory;
  symbol?: string;
  tag?: string; // tag_slug
  featured?: boolean;
  search?: string;
  /** "views": lượt xem 30 ngày gần nhất. */
  orderBy?: "newest" | "views";
  limit?: number;
  offset?: number;
};

/** "Thép xây dựng" → "thep-xay-dung". Dùng cho slug bài và tag. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

/** Mã cổ phiếu hợp lệ: 3 ký tự chữ/số viết hoa (HPG, E1VFVN30 cũng chấp nhận tới 10 ký tự). */
export const normalizeSymbol = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);

/** Dòng "Nhãn: nội dung" của hộp Tóm tắt nhanh. */
export function summaryRows(summary: string): { label: string; text: string }[] {
  return summary
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf(":");
      return i > 0 && i < 30 ? { label: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : { label: "", text: l };
    });
}

export const isLive = (p: Pick<PostRecord, "status" | "published_at">, now = Date.now()) =>
  p.status === "published" && !!p.published_at && Date.parse(p.published_at) <= now;
