import type { SupabaseClient } from "@supabase/supabase-js";
import type { SignupRepository } from "./signup.repository";
import {
  SIGNUP_STATUSES,
  type NewSignup,
  type Signup,
  type SignupFilter,
  type SignupPatch,
  type SignupStats,
  type SignupStatus,
} from "./signup.types";

const TABLE = "signups";
// "*": DB chưa thêm cột email (chưa chạy lại schema.sql) thì danh sách vẫn đọc được.
const COLUMNS = "*";

// Bỏ các ký tự có nghĩa trong cú pháp lọc của PostgREST để từ khoá không phá được câu lọc.
const sanitizeSearch = (q: string) => q.replace(/[,()*%\\]/g, " ").trim().slice(0, 50);

/** Bảng `signups` trên Supabase. Lọc, tìm và đếm đều chạy trong database. */
export class SupabaseSignupRepository implements SignupRepository {
  constructor(private readonly db: SupabaseClient) {}

  async create({ email, ...rest }: NewSignup): Promise<void> {
    const row: NewSignup = email ? { ...rest, email } : rest;
    const { error } = await this.db.from(TABLE).insert(row);
    if (!error) return;
    // DB cũ chưa có cột email: vẫn lưu khách, ghi email vào lời nhắn để không mất liên lạc.
    if (email && /email/.test(error.message)) {
      const note = [rest.note, `Email: ${email}`].filter(Boolean).join("\n");
      const retry = await this.db.from(TABLE).insert({ ...rest, note });
      if (!retry.error) return;
      throw new Error(retry.error.message);
    }
    throw new Error(error.message);
  }

  async list(filter: SignupFilter, limit = 500): Promise<Signup[]> {
    let query = this.db.from(TABLE).select(COLUMNS).order("created_at", { ascending: false }).limit(limit);
    if (filter.status) query = query.eq("status", filter.status);
    const q = filter.q ? sanitizeSearch(filter.q) : "";
    if (q) query = query.or(`name.ilike.*${q}*,phone.ilike.*${q}*,email.ilike.*${q}*`);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data as Signup[];
  }

  async stats(): Promise<SignupStats> {
    const count = async (apply: (q: ReturnType<typeof this.head>) => ReturnType<typeof this.head>) => {
      const { count, error } = await apply(this.head());
      if (error) throw new Error(error.message);
      return count ?? 0;
    };
    const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    // 6 truy vấn đếm chạy song song, mỗi cái chỉ trả về một con số.
    const [total, lastWeek, ...perStatus] = await Promise.all([
      count((q) => q),
      count((q) => q.gte("created_at", weekAgo)),
      ...SIGNUP_STATUSES.map((s) => count((q) => q.eq("status", s))),
    ]);
    const byStatus = Object.fromEntries(SIGNUP_STATUSES.map((s, i) => [s, perStatus[i]])) as Record<SignupStatus, number>;
    return { total, lastWeek, byStatus };
  }

  async update(id: number, patch: SignupPatch): Promise<void> {
    const { error } = await this.db.from(TABLE).update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  }

  private head() {
    return this.db.from(TABLE).select("id", { count: "exact", head: true });
  }
}
