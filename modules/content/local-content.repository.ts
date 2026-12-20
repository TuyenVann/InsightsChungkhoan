import "server-only";
import { JsonFileStore } from "../shared/json-file-store";
import type { ContentRepository } from "./content.repository";
import type { ContentRow } from "./content.types";

/** Bản lưu trên máy cho chế độ demo (.data/content.json). */
export class LocalContentRepository implements ContentRepository {
  private readonly store = new JsonFileStore<ContentRow>("content");

  list(): Promise<ContentRow[]> {
    return this.store.read();
  }

  upsert(key: string, data: unknown): Promise<void> {
    const row: ContentRow = { key, data, updated_at: new Date().toISOString() };
    return this.store.update((rows) => ({ rows: [...rows.filter((r) => r.key !== key), row], result: undefined }));
  }

  remove(key: string): Promise<void> {
    return this.store.update((rows) => ({ rows: rows.filter((r) => r.key !== key), result: undefined }));
  }
}
