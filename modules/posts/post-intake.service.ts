import { getSchema } from "@tiptap/core";
import type { MediaStorage } from "../media/media.storage";
import { fail, ok, type Result } from "../shared/result";
import { postExtensions } from "./post.extensions";
import type { PostWriter } from "./post.repository";
import { PostIntakeSchema, checkImage, newImagePath } from "./post.schema";
import { readingMinutes } from "./post.text";
import { slugify, type PostDoc, type PostNode, type PostRecord } from "./post.types";

/** Trong bài gửi tới, ảnh viết là "anh:<tên>"; <tên> là tên trường của file gửi kèm. */
const IMAGE_REF = "anh:";
const MAX_IMAGES = 10;

export type IntakeError = { message: string; reason: "invalid" | "duplicate" | "failed" };
export type IntakeResult = { ok: true; value: Pick<PostRecord, "id" | "slug"> } | { ok: false; error: IntakeError };

const reject = (reason: IntakeError["reason"], message: string): IntakeResult => ({ ok: false, error: { reason, message } });

/**
 * Nhận bài từ công cụ tự động (POST /api/nhan-bai) và lưu thành BẢN NHÁP để chủ blog duyệt.
 * Kiểm tra hết rồi mới tải ảnh, nên bài lỗi không để lại file thừa.
 */
export class PostIntakeService {
  constructor(
    private readonly posts: Pick<PostWriter, "slugTaken" | "create">,
    private readonly media: Pick<MediaStorage, "upload" | "publicUrl">,
  ) {}

  async receive(input: unknown, files: ReadonlyMap<string, Blob>): Promise<IntakeResult> {
    const parsed = PostIntakeSchema.safeParse(input);
    if (!parsed.success) return reject("invalid", parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.");
    const { cover, slug: wanted, tags, content, ...draft } = parsed.data;

    const images = this.planImages(content, cover, files);
    if (!images.ok) return reject("invalid", images.error);
    const doc = withImageUrls(content, (name) => this.media.publicUrl(images.value.get(name)!.path));
    const broken = schemaError(doc);
    if (broken) return reject("invalid", `Nội dung bài sai cấu trúc: ${broken}`);

    const slug = wanted || slugify(draft.title);
    if (!slug) return reject("invalid", "Tiêu đề cần có chữ hoặc số.");
    try {
      // Gửi lại cùng một bài thì báo trùng, không tạo thêm bản "-2".
      if (await this.posts.slugTaken(slug)) return reject("duplicate", `Đã có bài với đường dẫn "${slug}".`);
      await Promise.all([...images.value.values()].map(async ({ path, file }) => this.media.upload(path, new Uint8Array(await file.arrayBuffer()), file.type)));
      const row = await this.posts.create({
        ...draft,
        slug,
        content: doc,
        tags,
        tag_slugs: tags.map(slugify),
        cover_path: images.value.get(cover)!.path,
        reading_minutes: readingMinutes(doc),
        featured: false,
        status: "draft",
        published_at: null,
      });
      return { ok: true, value: { id: row.id, slug: row.slug } };
    } catch (e) {
      return reject("failed", `Lưu không được: ${(e as Error).message}`);
    }
  }

  /** Ghép mỗi ảnh được nhắc tới với file gửi kèm và cấp sẵn đường dẫn trong kho. */
  private planImages(doc: PostDoc, cover: string, files: ReadonlyMap<string, Blob>): Result<Map<string, { path: string; file: Blob }>> {
    const names = new Set([cover]);
    for (const src of imageSources(doc)) {
      if (!src.startsWith(IMAGE_REF)) return fail(`Ảnh trong bài phải gửi kèm và ghi dạng "${IMAGE_REF}<tên>".`);
      names.add(src.slice(IMAGE_REF.length));
    }
    if (names.size > MAX_IMAGES) return fail(`Tối đa ${MAX_IMAGES} ảnh mỗi bài.`);
    const out = new Map<string, { path: string; file: Blob }>();
    for (const name of names) {
      const file = files.get(name);
      if (!file) return fail(`Thiếu file ảnh "${name}".`);
      const type = checkImage(file);
      if (!type.ok) return fail(`Ảnh "${name}": ${type.error}`);
      out.set(name, { path: newImagePath(type.value), file });
    }
    return ok(out);
  }
}

const imageSources = (node: PostNode): string[] => [
  ...(node.type === "image" ? [String(node.attrs?.src ?? "")] : []),
  ...(node.content ?? []).flatMap(imageSources),
];

function withImageUrls<T extends PostNode>(node: T, urlOf: (name: string) => string): T {
  return {
    ...node,
    ...(node.type === "image" && { attrs: { ...node.attrs, src: urlOf(String(node.attrs?.src).slice(IMAGE_REF.length)) } }),
    ...(node.content && { content: node.content.map((c) => withImageUrls(c, urlOf)) }),
  };
}

let schema: ReturnType<typeof getSchema> | undefined;
/** Thử dựng bằng đúng bộ khối của trình soạn; trả về lỗi nếu có khối lạ hoặc lồng sai. */
function schemaError(doc: PostDoc): string | null {
  try {
    (schema ??= getSchema(postExtensions)).nodeFromJSON(doc).check();
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
