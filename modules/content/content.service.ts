import * as site from "@/content/site";
import * as siteEn from "@/content/site.en";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { fail, ok, type Result } from "../shared/result";
import type { ContentReader, ContentWriter } from "./content.repository";
import { sectionByKey, sections, sectionSchema, type Section } from "./content.sections";
import { isTranslatable } from "./content.fields";
import { overlay } from "./content.i18n";
import type { ContentRow, SiteContent } from "./content.types";

/** Khoá lưu trong bảng site_content: tiếng Việt dùng tên phần ("services"), bản dịch thêm tiền tố ("en:services"). */
export const storageKey = (key: string, locale: Locale) => (locale === DEFAULT_LOCALE ? key : `${locale}:${key}`);

const enDefaults = siteEn as unknown as Record<string, unknown>;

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

  /**
   * Nội dung các trang theo ngôn ngữ. Tiếng Việt: bản lưu nếu hợp lệ, không thì mặc định trong content/site.ts.
   * Tiếng Anh: lấy bản tiếng Việt rồi thay chữ bằng (1) bản dịch mặc định content/site.en.ts, chỉ ở những câu tiếng Việt
   * chưa sửa, và (2) bản dịch đã lưu ở tab EN. Chỗ nào chưa dịch thì giữ tiếng Việt.
   */
  async getSiteContent(locale: Locale = DEFAULT_LOCALE, rows?: Map<string, ContentRow>): Promise<SiteContent> {
    const saved = rows ?? (await this.savedRows());
    const en = locale === "en";
    const out: Record<string, unknown> = { menu: en ? siteEn.menu : site.menu, workTabs: en ? siteEn.workTabs : site.workTabs };
    for (const s of sections) {
      const vi = this.resolve(s, saved.get(s.key));
      out[s.key] = en && isTranslatable(s.root) ? this.translate(s, vi, saved.get(storageKey(s.key, "en"))) : vi;
    }
    return out as SiteContent;
  }

  /** Phần có dịch được sang ngôn ngữ này không (link, mạng xã hội thì không). */
  translatable(key: string, locale: Locale): boolean {
    const section = sectionByKey(key);
    return !!section && (locale === DEFAULT_LOCALE || isTranslatable(section.root));
  }

  async save(key: string, data: unknown, locale: Locale = DEFAULT_LOCALE): Promise<Result<unknown>> {
    const section = sectionByKey(key);
    if (!section || !this.translatable(key, locale)) return fail("Không tìm thấy phần nội dung này.");
    const parsed = sectionSchema(section).safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.");
    try {
      await this.requireWriter().upsert(storageKey(key, locale), parsed.data);
    } catch (e) {
      return fail(`Lưu không được: ${(e as Error).message}`);
    }
    return ok(parsed.data);
  }

  async reset(key: string, locale: Locale = DEFAULT_LOCALE): Promise<Result> {
    if (!this.translatable(key, locale)) return fail("Không tìm thấy phần nội dung này.");
    try {
      await this.requireWriter().remove(storageKey(key, locale));
    } catch (e) {
      return fail(`Không khôi phục được: ${(e as Error).message}`);
    }
    return ok(undefined);
  }

  private resolve(s: Section, row: ContentRow | undefined): unknown {
    if (!row) return s.defaults;
    // Bản lưu cũ có thể thiếu trường mới thêm: bù mặc định trước khi kiểm tra, nếu không cả phần đã lưu bị coi là hỏng.
    const data = s.root.type === "group" && row.data && typeof row.data === "object" ? { ...(s.defaults as object), ...row.data } : row.data;
    const parsed = sectionSchema(s).safeParse(data);
    return parsed.success ? parsed.data : s.defaults;
  }

  private translate(s: Section, vi: unknown, row: ContentRow | undefined): unknown {
    const withDefaults = overlay(s.root, vi, enDefaults[s.key], s.defaults);
    // Bản dịch đã lưu: chỉ nhận khi đúng định dạng, sai thì bỏ qua (giữ bản trên) chứ không làm hỏng trang.
    const parsed = row && sectionSchema(s).safeParse(row.data);
    return parsed && parsed.success ? overlay(s.root, withDefaults, parsed.data) : withDefaults;
  }

  private requireWriter(): ContentWriter {
    if (!this.writer) throw new Error("Service chỉ đọc");
    return this.writer;
  }
}
