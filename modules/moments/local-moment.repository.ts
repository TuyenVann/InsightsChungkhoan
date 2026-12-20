import "server-only";
import { JsonFileStore } from "../shared/json-file-store";
import type { MomentRepository } from "./moment.repository";
import type { MomentPatch, MomentRecord, NewMoment } from "./moment.types";

const newestFirst = (a: MomentRecord, b: MomentRecord) => b.taken_on.localeCompare(a.taken_on) || b.id - a.id;

/** Chế độ demo: .data/moments.json. */
export class LocalMomentRepository implements MomentRepository {
  private readonly store = new JsonFileStore<MomentRecord>("moments");

  async list(): Promise<MomentRecord[]> {
    return (await this.store.read()).sort(newestFirst);
  }

  create(input: NewMoment): Promise<MomentRecord> {
    return this.store.update((rows) => {
      const row: MomentRecord = { id: rows.reduce((m, r) => Math.max(m, r.id), 0) + 1, created_at: new Date().toISOString(), ...input };
      return { rows: [...rows, row], result: row };
    });
  }

  update(id: number, patch: MomentPatch): Promise<void> {
    return this.store.update((rows) => ({ rows: rows.map((r) => (r.id === id ? { ...r, ...patch } : r)), result: undefined }));
  }

  remove(id: number): Promise<MomentRecord | null> {
    return this.store.update((rows) => ({ rows: rows.filter((r) => r.id !== id), result: rows.find((r) => r.id === id) ?? null }));
  }
}
