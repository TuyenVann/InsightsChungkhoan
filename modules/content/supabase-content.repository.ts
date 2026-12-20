import type { SupabaseClient } from "@supabase/supabase-js";
import type { ContentRepository } from "./content.repository";
import type { ContentRow } from "./content.types";

const TABLE = "site_content";

/** Bảng `site_content` trên Supabase. Quyền đọc/ghi do RLS quyết định theo client truyền vào. */
export class SupabaseContentRepository implements ContentRepository {
  constructor(private readonly db: SupabaseClient) {}

  async list(): Promise<ContentRow[]> {
    const { data, error } = await this.db.from(TABLE).select("key, data, updated_at");
    if (error) throw new Error(error.message);
    return data;
  }

  async upsert(key: string, data: unknown): Promise<void> {
    const { error } = await this.db.from(TABLE).upsert({ key, data, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
  }

  async remove(key: string): Promise<void> {
    const { error } = await this.db.from(TABLE).delete().eq("key", key);
    if (error) throw new Error(error.message);
  }
}
