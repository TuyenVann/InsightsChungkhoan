import * as site from "@/content/site";
import { fail, ok, type Result } from "../shared/result";
import type { ContentReader, ContentWriter } from "./content.repository";
import { sectionByKey, sections, sectionSchema } from "./content.sections";
import type { ContentRow, SiteContent } from "./content.types";

/** Nghiệp vụ nội dung trang: gộp bản lưu với mặc định, kiểm tra và lưu từng phần. */
export class ContentService {
  constructor(
    private readonly reader: ContentReader,
    private readonly writer?: ContentWriter,
  ) {}

  /** Bản lưu theo key; lỗi đọc thì coi như chưa lưu gì để trang vẫn hiển thị được. */
  async savedRows(): Promise<Map<string, ContentRow>> {
    try {
      const rows = await this.reader.list();
      return new Map(rows.map((r) => [r.key, r]));
    } catch (e) {
      console.error("content: không đọc được bản lưu,", (e as Error).message);
      return new Map();
    }
  }

  /** Nội dung trang chủ: mỗi phần lấy bản lưu nếu hợp lệ, không thì dùng mặc định trong content/site.ts. */
  async getSiteContent(rows?: Map<string, ContentRow>): Promise<SiteContent> {
    const saved = rows ?? (await this.savedRows());
    const out: Record<string, unknown> = { menu: site.menu, workTabs: site.workTabs, posts: site.posts };
    for (const s of sections) {
      const row = saved.get(s.key);
      const parsed = row && sectionSchema(s).safeParse(row.data);
      if (!parsed || !parsed.success) out[s.key] = s.defaults;
      else out[s.key] = s.root.type === "group" ? { ...(s.defaults as object), ...(parsed.data as object) } : parsed.data;
    }
    return out as SiteContent;
  }

  async save(key: string, data: unknown): Promise<Result<unknown>> {
    const section = sectionByKey(key);
    if (!section) return fail("Không tìm thấy phần nội dung này.");
    const parsed = sectionSchema(section).safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.");
    try {
      await this.requireWriter().upsert(key, parsed.data);
    } catch (e) {
      return fail(`Lưu không được: ${(e as Error).message}`);
    }
    return ok(parsed.data);
  }

  async reset(key: string): Promise<Result> {
    if (!sectionByKey(key)) return fail("Không tìm thấy phần nội dung này.");
    try {
      await this.requireWriter().remove(key);
    } catch (e) {
      return fail(`Không khôi phục được: ${(e as Error).message}`);
    }
    return ok(undefined);
  }

  private requireWriter(): ContentWriter {
    if (!this.writer) throw new Error("Service chỉ đọc");
    return this.writer;
  }
}
