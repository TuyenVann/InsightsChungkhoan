import "server-only";
import { JsonFileStore } from "../shared/json-file-store";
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

/** Bản lưu trên máy cho chế độ demo (.data/signups.json). */
export class LocalSignupRepository implements SignupRepository {
  private readonly store = new JsonFileStore<Signup>("signups");

  create(input: NewSignup): Promise<void> {
    return this.store.update((rows) => {
      const id = rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
      const row: Signup = { id, created_at: new Date().toISOString(), status: "new", admin_note: null, ...input };
      return { rows: [...rows, row], result: undefined };
    });
  }

  async list(filter: SignupFilter, limit = 500): Promise<Signup[]> {
    const q = filter.q?.trim().toLowerCase();
    return (await this.store.read())
      .filter((s) => (!filter.status || s.status === filter.status) && (!q || s.name.toLowerCase().includes(q) || !!s.phone?.includes(q) || !!s.email?.toLowerCase().includes(q)))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }

  async stats(): Promise<SignupStats> {
    const rows = await this.store.read();
    const weekAgo = Date.now() - 7 * 864e5;
    const byStatus = Object.fromEntries(SIGNUP_STATUSES.map((s) => [s, 0])) as Record<SignupStatus, number>;
    let lastWeek = 0;
    for (const r of rows) {
      byStatus[r.status]++;
      if (Date.parse(r.created_at) > weekAgo) lastWeek++;
    }
    return { total: rows.length, lastWeek, byStatus };
  }

  update(id: number, patch: SignupPatch): Promise<void> {
    return this.store.update((rows) => ({ rows: rows.map((r) => (r.id === id ? { ...r, ...patch } : r)), result: undefined }));
  }
}
