import type { MediaStorage } from "../media/media.storage";
import { fail, ok, type Result } from "../shared/result";
import type { MomentReader, MomentRepository } from "./moment.repository";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MomentInputSchema, MomentPatchSchema } from "./moment.schema";
import type { Moment, MomentRecord } from "./moment.types";

const validId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0;
const firstIssue = (e: { issues: { message: string }[] }) => e.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.";

/** Phía khách: chỉ đọc. Lỗi đọc thì trả danh sách rỗng để trang vẫn hiện. */
export class MomentService {
  constructor(
    protected readonly reader: MomentReader,
    protected readonly storage: Pick<MediaStorage, "publicUrl">,
  ) {}

  protected withUrl = (m: MomentRecord): Moment => ({ ...m, url: this.storage.publicUrl(m.image_path) });

  async list(): Promise<Moment[]> {
    try {
      return (await this.reader.list()).map(this.withUrl);
    } catch (e) {
      console.error("moments: không đọc được,", (e as Error).message);
      return [];
    }
  }
}

/** Phía admin: thêm (upload ảnh rồi ghi DB), sửa, xoá (xoá DB rồi xoá file). */
export class MomentAdminService extends MomentService {
  constructor(
    private readonly repo: MomentRepository,
    private readonly media: MediaStorage,
  ) {
    super(repo, media);
  }

  async create(file: unknown, fields: Record<string, unknown>): Promise<Result<Moment>> {
    if (!(file instanceof Blob) || file.size === 0) return fail("Chọn một ảnh để tải lên.");
    const ext = IMAGE_TYPES[file.type as keyof typeof IMAGE_TYPES];
    if (!ext) return fail("Chỉ nhận ảnh WebP, JPEG hoặc PNG.");
    if (file.size > MAX_IMAGE_BYTES) return fail("Ảnh lớn hơn 4 MB, hãy chọn ảnh nhỏ hơn.");
    const parsed = MomentInputSchema.safeParse(fields);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const input = parsed.data;
    const path = `${input.taken_on.slice(0, 4)}/${crypto.randomUUID()}.${ext}`;
    try {
      await this.media.upload(path, new Uint8Array(await file.arrayBuffer()), file.type);
    } catch (e) {
      return fail(`Tải ảnh lên không được: ${(e as Error).message}`);
    }
    try {
      const row = await this.repo.create({ ...dropEmptyTranslations(input), image_path: path });
      return ok(this.withUrl(row));
    } catch (e) {
      // Ghi DB lỗi thì dọn file vừa tải để kho ảnh không có file mồ côi.
      await this.media.remove([path]).catch(() => undefined);
      return fail(saveError(e));
    }
  }

  async update(id: number, fields: Record<string, unknown>): Promise<Result> {
    if (!validId(id)) return fail("Không tìm thấy ảnh.");
    const parsed = MomentPatchSchema.safeParse(fields);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    try {
      await this.repo.update(id, parsed.data).catch((e: Error) => {
        // DB cũ chưa có cột tiếng Anh mà ảnh cũng không có bản dịch: lưu phần tiếng Việt như trước.
        const hasEn = parsed.data.caption_en || parsed.data.story_en;
        if (hasEn || !/caption_en|story_en/.test(e.message)) throw e;
        return this.repo.update(id, dropEmptyTranslations(parsed.data));
      });
      return ok(undefined);
    } catch (e) {
      return fail(saveError(e));
    }
  }

  async remove(id: number): Promise<Result> {
    if (!validId(id)) return fail("Không tìm thấy ảnh.");
    try {
      const row = await this.repo.remove(id);
      if (row) await this.media.remove([row.image_path]).catch((e) => console.error("moments: không xoá được file,", e.message));
      return ok(undefined);
    } catch (e) {
      return fail(`Xoá không được: ${(e as Error).message}`);
    }
  }
}

/** Ảnh mới thường chưa có bản tiếng Anh: không gửi cột trống, để vẫn lưu được khi DB chưa có cột caption_en/story_en. */
function dropEmptyTranslations<T extends { caption_en?: string | null; story_en?: string | null }>(input: T): T {
  const out = { ...input };
  if (!out.caption_en) delete out.caption_en;
  if (!out.story_en) delete out.story_en;
  return out;
}

function saveError(e: unknown): string {
  const msg = (e as Error).message;
  if (/caption_en|story_en/.test(msg)) return "DB chưa có cột tiếng Anh cho ảnh. Chạy lại supabase/schema.sql trên Supabase rồi thử lại.";
  return `Lưu không được: ${msg}`;
}
