import "server-only";
import { JsonFileStore } from "../shared/json-file-store";
import type { PostRepository } from "./post.repository";
import { addDays, viewsByPost, vnDay, type ViewDay } from "./post.stats";
import { isLive, RECENT_VIEW_DAYS, slugify, type NewPost, type PostPatch, type PostQuery, type PostRecord, type PostSummaryRecord } from "./post.types";

const summary = ({ content: _c, summary: _s, ...rest }: PostRecord): PostSummaryRecord => rest;
const fold = (s: string) => slugify(s).replace(/-/g, " ");

/** Chế độ demo: .data/posts.json. Lọc trong bộ nhớ, giống kết quả của bản Supabase. */
export class LocalPostRepository implements PostRepository {
  private readonly store = new JsonFileStore<PostRecord>("posts");
  private readonly views = new JsonFileStore<ViewDay>("post-views");

  private async live() {
    const now = Date.now();
    return (await this.store.read()).filter((p) => isLive(p, now));
  }

  async listPublished(q: PostQuery): Promise<PostSummaryRecord[]> {
    const term = q.search ? fold(q.search) : "";
    const sym = q.search?.toUpperCase().replace(/[^A-Z0-9]/g, "") ?? "";
    const rows = (await this.live()).filter(
      (p) =>
        (!q.category || p.category === q.category) &&
        (!q.symbol || p.symbols.includes(q.symbol)) &&
        (!q.tag || p.tag_slugs.includes(q.tag)) &&
        (!q.featured || p.featured) &&
        (!term || fold(`${p.title} ${p.subtitle}`).includes(term) || p.symbols.includes(sym)),
    );
    const byViews = q.orderBy === "views";
    const recent = byViews ? viewsByPost(await this.views.read(), addDays(vnDay(Date.now()), 1 - RECENT_VIEW_DAYS)) : new Map<number, number>();
    const views = (p: PostRecord) => recent.get(p.id) ?? 0;
    rows.sort((a, b) => views(b) - views(a) || b.published_at!.localeCompare(a.published_at!) || b.id - a.id);
    const from = q.offset ?? 0;
    return rows.slice(from, from + (q.limit ?? 20)).map((p) => (byViews ? { ...summary(p), recent_views: views(p) } : summary(p)));
  }

  async getPublished(slug: string) {
    return (await this.live()).find((p) => p.slug === slug) ?? null;
  }

  async facets() {
    return (await this.live()).map(({ symbols, tags, tag_slugs }) => ({ symbols, tags, tag_slugs }));
  }

  async incrementViews(slug: string) {
    const id = await this.store.update((rows) => {
      const hit = rows.find((r) => r.slug === slug && isLive(r));
      return { rows: hit ? rows.map((r) => (r === hit ? { ...r, views: r.views + 1 } : r)) : rows, result: hit?.id };
    });
    if (id === undefined) return;
    const day = vnDay(Date.now());
    await this.views.update((rows) => {
      const seen = rows.some((r) => r.post_id === id && r.day === day);
      return {
        rows: seen ? rows.map((r) => (r.post_id === id && r.day === day ? { ...r, views: r.views + 1 } : r)) : [...rows, { post_id: id, day, views: 1 }],
        result: undefined,
      };
    });
  }

  async viewsSince(from: string) {
    return (await this.views.read()).filter((r) => r.day >= from);
  }

  async firstViewDay() {
    return (await this.views.read()).reduce<string | null>((min, r) => (min === null || r.day < min ? r.day : min), null);
  }

  async listAll() {
    return (await this.store.read()).sort((a, b) => b.updated_at.localeCompare(a.updated_at)).map(summary);
  }

  async getById(id: number) {
    return (await this.store.read()).find((p) => p.id === id) ?? null;
  }

  async slugTaken(slug: string, exceptId?: number) {
    return (await this.store.read()).some((p) => p.slug === slug && p.id !== exceptId);
  }

  create(input: NewPost) {
    return this.store.update((rows) => {
      const now = new Date().toISOString();
      const row: PostRecord = { ...input, id: rows.reduce((m, r) => Math.max(m, r.id), 0) + 1, views: 0, created_at: now, updated_at: now };
      return { rows: [...rows, row], result: row };
    });
  }

  update(id: number, patch: PostPatch) {
    return this.store.update((rows) => {
      const row = rows.find((r) => r.id === id);
      if (!row) throw new Error("Không tìm thấy bài");
      const next = { ...row, ...patch, updated_at: new Date().toISOString() };
      return { rows: rows.map((r) => (r.id === id ? next : r)), result: next };
    });
  }

  async remove(id: number) {
    await this.views.update((rows) => ({ rows: rows.filter((r) => r.post_id !== id), result: undefined }));
    return this.store.update((rows) => ({ rows: rows.filter((r) => r.id !== id), result: rows.find((r) => r.id === id) ?? null }));
  }
}
