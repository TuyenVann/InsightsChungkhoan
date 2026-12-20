import type { ContentRow } from "./content.types";

/** Đọc nội dung đã lưu. Trang chủ chỉ cần quyền này. */
export interface ContentReader {
  list(): Promise<ContentRow[]>;
}

/** Ghi nội dung. Chỉ admin có. */
export interface ContentWriter {
  upsert(key: string, data: unknown): Promise<void>;
  remove(key: string): Promise<void>;
}

export type ContentRepository = ContentReader & ContentWriter;
