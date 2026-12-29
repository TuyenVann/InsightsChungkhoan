import type { MediaStorage } from "../media/media.storage";
import { rankForNewcomer } from "../feed/feed.ranking";
import { fail, ok, type Result } from "../shared/result";
import type { PostReader, PostRepository } from "./post.repository";
import { PostDraftSchema, PublishSchema, checkImage, newImagePath } from "./post.schema";
import { readingMinutes } from "./post.text";
import { FEED_PAGE_SIZE, READER_FEED_SIZE, slugify, type Post, type PostPage, type PostQuery, type PostRecord, type PostSummary, type PostSummaryRecord } from "./post.types";

const validId = (id: unknown): id is number => Number.isSafeInteger(id) && (id as number) > 0;
const firstIssue = (e: { issues: { message: string }[] }) => e.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.";
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type Facet = { slug: string; label: string; count: number };

/** Phía khách: chỉ đọc. Lỗi đọc thì trả rỗng để trang vẫn hiện. */
export class PostService {
  constructor(
    protected readonly reader: PostReader,
    protected readonly storage: Pick<MediaStorage, "publicUrl">,
  ) {}

  protected withCover = <T extends PostSummaryRecord>(p: T): T & { cover_url: string | null } => ({
    ...p,
    cover_url: p.cover_path ? this.storage.publicUrl(p.cover_path) : null,
  });

  async list(query: PostQuery = {}): Promise<PostSummary[]> {
    try {
      return (await this.reader.listPublished(query)).map(this.withCover);
    } catch (e) {
      console.error("posts: không đọc được danh sách,", (e as Error).message);
      return [];
    }
  }

  /** Một trang danh sách. Lấy dư một bài để biết còn nữa không, khỏi phải đếm. Lỗi đọc thì ném ra cho nơi gọi tự xử lý. */
  async page(query: PostQuery = {}, offset = 0, size = FEED_PAGE_SIZE): Promise<PostPage> {
    const rows = await this.reader.listPublished({ ...query, offset, limit: size + 1 });
    return { posts: rows.slice(0, size).map(this.withCover), more: rows.length > size };
  }

  /** Trang đầu, dựng ở server: lỗi đọc thì trả rỗng để trang vẫn hiện. */
  async firstPage(query: PostQuery = {}, size = FEED_PAGE_SIZE): Promise<PostPage> {
    try {
      return await this.page(query, 0, size);
    } catch (e) {
      console.error("posts: không đọc được danh sách,", (e as Error).message);
      return { posts: [], more: false };
    }
  }

  /** Các bài mới nhất để trình duyệt xếp lại theo người đọc, giữ thứ tự ngày đăng. */
  readerPage(query: PostQuery = {}): Promise<PostPage> {
    return this.firstPage(query, READER_FEED_SIZE);
  }

  /** Tab "Dành cho bạn": như trên nhưng xếp sẵn thứ tự cho khách chưa đọc bài nào. */
  async forYouPage(): Promise<PostPage> {
    const [page, popular] = await Promise.all([this.readerPage(), this.list({ orderBy: "views" })]);
    const views = new Map(popular.map((p) => [p.id, p.recent_views ?? p.views]));
    return { ...page, posts: rankForNewcomer(page.posts, views, Date.now()) };
  }

  async get(slug: string): Promise<Post | null> {
    if (!SLUG_RE.test(slug)) return null;
    try {
      const p = await this.reader.getPublished(slug);
      return p && this.withCover(p);
    } catch (e) {
      console.error("posts: không đọc được bài,", (e as Error).message);
      return null;
    }
  }

  /** Bài cùng mã, rồi cùng danh mục; không lặp bài đang đọc. */
  async related(post: PostRecord, limit = 3): Promise<PostSummary[]> {
    const seen = new Set([post.id]);
    const out: PostSummary[] = [];
    const take = (rows: PostSummary[]) => rows.forEach((r) => !seen.has(r.id) && out.length < limit && (seen.add(r.id), out.push(r)));
    if (post.symbols[0]) take(await this.list({ symbol: post.symbols[0], limit: limit + 1 }));
    if (out.length < limit) take(await this.list({ category: post.category, limit: limit + 1 }));
    if (out.length < limit) take(await this.list({ limit: limit + 1 }));
    return out;
  }

  /** Bài đề xuất ở trang tư vấn: bài ghim trước, thiếu thì bù bằng bài mới nhất. */
  async recommended(limit = 3): Promise<PostSummary[]> {
    const [pinned, latest] = await Promise.all([this.list({ featured: true, limit }), this.list({ limit })]);
    const pinnedIds = new Set(pinned.map((p) => p.id));
    return [...pinned, ...latest.filter((p) => !pinnedIds.has(p.id))].slice(0, limit);
  }

  /** Mã cổ phiếu và tag kèm số bài, nhiều bài trước. */
  async facets(): Promise<{ symbols: Facet[]; tags: Facet[] }> {
    let rows: Awaited<ReturnType<PostReader["facets"]>> = [];
    try {
      rows = await this.reader.facets();
    } catch (e) {
      console.error("posts: không đọc được mã/tag,", (e as Error).message);
    }
    const symbols = new Map<string, Facet>();
    const tags = new Map<string, Facet>();
    for (const r of rows) {
      r.symbols.forEach((s) => symbols.set(s, { slug: s, label: s, count: (symbols.get(s)?.count ?? 0) + 1 }));
      r.tag_slugs.forEach((s, i) => tags.set(s, { slug: s, label: tags.get(s)?.label ?? r.tags[i] ?? s, count: (tags.get(s)?.count ?? 0) + 1 }));
    }
    const byCount = (a: Facet, b: Facet) => b.count - a.count || a.label.localeCompare(b.label, "vi");
    return { symbols: [...symbols.values()].sort(byCount), tags: [...tags.values()].sort(byCount) };
  }

  async addView(slug: string): Promise<void> {
    if (!SLUG_RE.test(slug)) return;
    await this.reader.incrementViews(slug).catch((e) => console.error("posts: không đếm được lượt xem,", e.message));
  }
}

/** Phía admin: lưu nháp, đăng/hẹn giờ, gỡ, xoá, tải ảnh. */
export class PostAdminService extends PostService {
  constructor(
    private readonly repo: PostRepository,
    private readonly media: MediaStorage,
  ) {
    super(repo, media);
  }

  async listAll(): Promise<PostSummary[]> {
    return (await this.repo.listAll()).map(this.withCover);
  }

  async getForEdit(id: number): Promise<Post | null> {
    if (!validId(id)) return null;
    const p = await this.repo.getById(id);
    return p && this.withCover(p);
  }

  /** Slug không trùng: "hpg-thep" → "hpg-thep-2"... */
  private async uniqueSlug(base: string, exceptId?: number) {
    const root = base || `bai-viet-${Date.now().toString(36)}`;
    for (let n = 1; n < 50; n++) {
      const slug = n === 1 ? root : `${root}-${n}`;
      if (!(await this.repo.slugTaken(slug, exceptId))) return slug;
    }
    return `${root}-${crypto.randomUUID().slice(0, 6)}`;
  }

  /** Lưu (tự động hoặc bấm). id null = tạo bài mới. Bài đã đăng giữ nguyên slug để link cũ không chết, trừ khi đổi slug tay. */
  async save(id: number | null, input: unknown): Promise<Result<Post>> {
    const parsed = PostDraftSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const { slug: wanted, tags, ...draft } = parsed.data;
    const fields = { ...draft, tags, tag_slugs: tags.map(slugify), reading_minutes: readingMinutes(draft.content) };
    try {
      if (id === null) {
        const slug = await this.uniqueSlug(wanted || slugify(draft.title));
        const row = await this.repo.create({ ...fields, slug, status: "draft", published_at: null });
        return ok(this.withCover(row));
      }
      if (!validId(id)) return fail("Không tìm thấy bài.");
      const current = await this.repo.getById(id);
      if (!current) return fail("Không tìm thấy bài.");
      const base = wanted ?? (current.status === "draft" ? slugify(draft.title) : current.slug);
      const slug = base === current.slug ? base : await this.uniqueSlug(base, id);
      const row = await this.repo.update(id, { ...fields, slug });
      if (current.cover_path && current.cover_path !== row.cover_path) await this.dropFiles([current.cover_path]);
      return ok(this.withCover(row));
    } catch (e) {
      return fail(`Lưu không được: ${(e as Error).message}`);
    }
  }

  async publish(id: number, input: unknown): Promise<Result<Post>> {
    const parsed = PublishSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    try {
      const current = validId(id) ? await this.repo.getById(id) : null;
      if (!current) return fail("Không tìm thấy bài.");
      if (!current.title.trim()) return fail("Bài cần có tiêu đề trước khi đăng.");
      // Đăng lại bài đã đăng thì giữ ngày cũ, trừ khi chọn hẹn giờ.
      const at = parsed.data.publish_at ?? (current.status === "published" ? current.published_at : null) ?? new Date().toISOString();
      return ok(this.withCover(await this.repo.update(id, { status: "published", published_at: new Date(at).toISOString() })));
    } catch (e) {
      return fail(`Đăng không được: ${(e as Error).message}`);
    }
  }

  async unpublish(id: number): Promise<Result> {
    if (!validId(id)) return fail("Không tìm thấy bài.");
    try {
      await this.repo.update(id, { status: "draft" });
      return ok(undefined);
    } catch (e) {
      return fail(`Gỡ bài không được: ${(e as Error).message}`);
    }
  }

  /** Ghim hoặc bỏ ghim ở ô Tuyển chọn. */
  async setFeatured(id: number, featured: boolean): Promise<Result> {
    if (!validId(id)) return fail("Không tìm thấy bài.");
    try {
      await this.repo.update(id, { featured });
      return ok(undefined);
    } catch (e) {
      return fail(`${featured ? "Ghim" : "Bỏ ghim"} không được: ${(e as Error).message}`);
    }
  }

  /** Chép một bài thành bản nháp mới. Không chép ảnh bìa: hai bài chung một file thì xoá bài này sẽ mất ảnh của bài kia. */
  async duplicate(id: number): Promise<Result<Post>> {
    try {
      const src = validId(id) ? await this.repo.getById(id) : null;
      if (!src) return fail("Không tìm thấy bài.");
      const title = src.title ? `${src.title} (bản sao)`.slice(0, 200) : "";
      const row = await this.repo.create({
        title,
        slug: await this.uniqueSlug(slugify(title)),
        subtitle: src.subtitle,
        summary: src.summary,
        content: src.content,
        category: src.category,
        symbols: src.symbols,
        tags: src.tags,
        tag_slugs: src.tag_slugs,
        reading_minutes: src.reading_minutes,
        cover_path: null,
        featured: false,
        status: "draft",
        published_at: null,
      });
      return ok(this.withCover(row));
    } catch (e) {
      return fail(`Nhân bản không được: ${(e as Error).message}`);
    }
  }

  async remove(id: number): Promise<Result> {
    if (!validId(id)) return fail("Không tìm thấy bài.");
    try {
      const row = await this.repo.remove(id);
      if (row?.cover_path) await this.dropFiles([row.cover_path]);
      return ok(undefined);
    } catch (e) {
      return fail(`Xoá không được: ${(e as Error).message}`);
    }
  }

  /** Ảnh bìa hoặc ảnh trong bài, đã nén WebP ở trình duyệt. */
  async uploadImage(file: unknown): Promise<Result<{ path: string; url: string }>> {
    if (!(file instanceof Blob) || file.size === 0) return fail("Chọn một ảnh để tải lên.");
    const type = checkImage(file);
    if (!type.ok) return type;
    const path = newImagePath(type.value);
    try {
      await this.media.upload(path, new Uint8Array(await file.arrayBuffer()), file.type);
      return ok({ path, url: this.media.publicUrl(path) });
    } catch (e) {
      return fail(`Tải ảnh lên không được: ${(e as Error).message}`);
    }
  }

  private dropFiles(paths: string[]) {
    return this.media.remove(paths).catch((e) => console.error("posts: không xoá được ảnh,", e.message));
  }
}
