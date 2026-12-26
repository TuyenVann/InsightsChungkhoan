import type { ViewDay } from "./post.stats";
import type { NewPost, PostPatch, PostQuery, PostRecord, PostSummaryRecord } from "./post.types";

/** Phía khách: chỉ thấy bài đã đăng và đã tới giờ đăng (RLS cũng chặn ở DB). */
export interface PostReader {
  listPublished(query: PostQuery): Promise<PostSummaryRecord[]>;
  getPublished(slug: string): Promise<PostRecord | null>;
  /** Mã và tag của mọi bài đã đăng, để dựng trang /ma, /chu-de và ô Chủ đề. */
  facets(): Promise<Pick<PostRecord, "symbols" | "tags" | "tag_slugs">[]>;
  incrementViews(slug: string): Promise<void>;
}

/** Phía admin: thấy cả bản nháp. */
export interface PostWriter {
  listAll(): Promise<PostSummaryRecord[]>;
  getById(id: number): Promise<PostRecord | null>;
  slugTaken(slug: string, exceptId?: number): Promise<boolean>;
  create(input: NewPost): Promise<PostRecord>;
  update(id: number, patch: PostPatch): Promise<PostRecord>;
  /** Xoá và trả về dòng đã xoá (để dọn ảnh bìa), null nếu không có. */
  remove(id: number): Promise<PostRecord | null>;
}

/** Lượt xem theo ngày, chỉ admin đọc được. */
export interface PostStatsReader {
  /** Mọi dòng từ ngày `from` (YYYY-MM-DD, giờ Việt Nam) tới nay. */
  viewsSince(from: string): Promise<ViewDay[]>;
  firstViewDay(): Promise<string | null>;
}

export type PostRepository = PostReader & PostWriter & PostStatsReader;

/** Cột của thẻ bài (không có nội dung). */
export const SUMMARY_COLUMNS =
  "id,slug,title,subtitle,cover_path,category,symbols,tags,tag_slugs,status,published_at,featured,reading_minutes,views,created_at,updated_at";
