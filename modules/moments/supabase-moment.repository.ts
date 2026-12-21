import type { SupabaseClient } from "@supabase/supabase-js";
import type { MomentRepository } from "./moment.repository";
import type { MomentPatch, MomentRecord, NewMoment } from "./moment.types";

const TABLE = "moments";
// "*" thay vì liệt kê cột: DB chưa thêm cột bản dịch (caption_en, story_en) thì trang ảnh vẫn chạy.
const COLUMNS = "*";

/** Bảng `moments` trên Supabase. Sắp xếp chạy trong DB nhờ index (taken_on desc, id desc). */
export class SupabaseMomentRepository implements MomentRepository {
  constructor(private readonly db: SupabaseClient) {}

  async list(): Promise<MomentRecord[]> {
    const { data, error } = await this.db
      .from(TABLE)
      .select(COLUMNS)
      .order("taken_on", { ascending: false })
      .order("id", { ascending: false })
      .limit(1000);
    if (error) throw new Error(error.message);
    return data as MomentRecord[];
  }

  async create(input: NewMoment): Promise<MomentRecord> {
    const { data, error } = await this.db.from(TABLE).insert(input).select(COLUMNS).single();
    if (error) throw new Error(error.message);
    return data as MomentRecord;
  }

  async update(id: number, patch: MomentPatch): Promise<void> {
    const { error } = await this.db.from(TABLE).update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  }

  async remove(id: number): Promise<MomentRecord | null> {
    const { data, error } = await this.db.from(TABLE).delete().eq("id", id).select(COLUMNS).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as MomentRecord | null) ?? null;
  }
}
