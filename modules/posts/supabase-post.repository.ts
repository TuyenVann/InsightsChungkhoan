import type { SupabaseClient } from "@supabase/supabase-js";
import { SUMMARY_COLUMNS, type PostRepository } from "./post.repository";
import type { ViewDay } from "./post.stats";
import type { NewPost, PostPatch, PostQuery, PostRecord, PostSummaryRecord } from "./post.types";

const TABLE = "posts";
const VIEWS = "post_views_daily";
/** PostgREST trả tối đa 1000 dòng mỗi lần. */
const PAGE = 1000;
/** Hàm recent_views() trong schema.sql, PostgREST cho đọc và sắp xếp như một cột. */
const RECENT = "recent_views";
/** Mã lỗi Postgres khi database chưa chạy schema.sql mới nên chưa có hàm trên. */
const UNDEFINED_COLUMN = "42703";

/** Bỏ ký tự đặc biệt của cú pháp lọc PostgREST (dấu phẩy, ngoặc...) khỏi từ khoá tìm kiếm. */
const cleanTerm = (q: string) => q.replace(/[,()*%{}"\\:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);

/** Bảng `posts` trên Supabase. Lọc, sắp xếp, phân trang đều chạy trong DB (index published_at, GIN symbols/tag_slugs). */
export class SupabasePostRepository implements PostRepository {
  constructor(private readonly db: SupabaseClient) {}

  private published(columns: string) {
    return this.db.from(TABLE).select(columns).eq("status", "published").lte("published_at", new Date().toISOString());
  }

  async listPublished(q: PostQuery): Promise<PostSummaryRecord[]> {
    if (q.orderBy !== "views") return this.listBy(q, null);
    try {
      return await this.listBy(q, RECENT);
    } catch (e) {
      if ((e as { code?: string }).code !== UNDEFINED_COLUMN) throw e;
      return this.listBy(q, "views"); // chưa chạy schema.sql mới: tạm xếp theo tổng lượt xem
    }
  }

  /** `views`: cột lượt xem để xếp trước, null thì chỉ xếp theo ngày đăng. */
  private async listBy(q: PostQuery, views: typeof RECENT | "views" | null): Promise<PostSummaryRecord[]> {
    let req = this.published(views === RECENT ? `${SUMMARY_COLUMNS},${RECENT}` : SUMMARY_COLUMNS);
    if (q.category) req = req.eq("category", q.category);
    if (q.symbol) req = req.contains("symbols", [q.symbol]);
    if (q.tag) req = req.contains("tag_slugs", [q.tag]);
    if (q.featured) req = req.eq("featured", true);
    if (q.search) {
      const term = cleanTerm(q.search);
      const sym = term.toUpperCase().replace(/[^A-Z0-9]/g, "");
      const ors = [`title.ilike.*${term}*`, `subtitle.ilike.*${term}*`];
      if (sym.length >= 2 && sym.length <= 10) ors.push(`symbols.cs.{${sym}}`);
      if (term) req = req.or(ors.join(","));
    }
    if (views) req = req.order(views, { ascending: false });
    const from = q.offset ?? 0;
    const { data, error } = await req.order("published_at", { ascending: false }).order("id", { ascending: false }).range(from, from + (q.limit ?? 20) - 1);
    if (error) throw Object.assign(new Error(error.message), { code: error.code });
    return data as unknown as PostSummaryRecord[];
  }

  async getPublished(slug: string): Promise<PostRecord | null> {
    const { data, error } = await this.published("*").eq("slug", slug).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as PostRecord | null) ?? null;
  }

  async facets() {
    const { data, error } = await this.published("symbols,tags,tag_slugs").limit(2000);
    if (error) throw new Error(error.message);
    return data as unknown as Pick<PostRecord, "symbols" | "tags" | "tag_slugs">[];
  }

  async incrementViews(slug: string) {
    const { error } = await this.db.rpc("increment_post_views", { p_slug: slug });
    if (error) throw new Error(error.message);
  }

  async listAll(): Promise<PostSummaryRecord[]> {
    const { data, error } = await this.db.from(TABLE).select(SUMMARY_COLUMNS).order("updated_at", { ascending: false }).limit(1000);
    if (error) throw new Error(error.message);
    return data as unknown as PostSummaryRecord[];
  }

  async getById(id: number): Promise<PostRecord | null> {
    const { data, error } = await this.db.from(TABLE).select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as PostRecord | null) ?? null;
  }

  async slugTaken(slug: string, exceptId?: number) {
    let req = this.db.from(TABLE).select("id", { count: "exact", head: true }).eq("slug", slug);
    if (exceptId) req = req.neq("id", exceptId);
    const { count, error } = await req;
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  }

  async create(input: NewPost): Promise<PostRecord> {
    const { data, error } = await this.db.from(TABLE).insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as PostRecord;
  }

  async update(id: number, patch: PostPatch): Promise<PostRecord> {
    const { data, error } = await this.db
      .from(TABLE)
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as PostRecord;
  }

  async remove(id: number): Promise<PostRecord | null> {
    const { data, error } = await this.db.from(TABLE).delete().eq("id", id).select("*").maybeSingle();
    if (error) throw new Error(error.message);
    return (data as PostRecord | null) ?? null;
  }

  async viewsSince(from: string): Promise<ViewDay[]> {
    const out: ViewDay[] = [];
    for (;;) {
      const { data, error } = await this.db
        .from(VIEWS)
        .select("post_id,day,views")
        .gte("day", from)
        .order("day")
        .order("post_id")
        .range(out.length, out.length + PAGE - 1);
      if (error) throw new Error(error.message);
      out.push(...(data as ViewDay[]));
      if (data.length < PAGE) return out;
    }
  }

  async firstViewDay(): Promise<string | null> {
    const { data, error } = await this.db.from(VIEWS).select("day").order("day").limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as { day: string } | null)?.day ?? null;
  }
}
