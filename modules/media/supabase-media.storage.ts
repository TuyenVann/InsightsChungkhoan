import type { SupabaseClient } from "@supabase/supabase-js";
import type { MediaStorage } from "./media.storage";

/** Supabase Storage, bucket public: đọc qua URL công khai, ghi/xoá do policy RLS (chỉ admin). */
export class SupabaseMediaStorage implements MediaStorage {
  constructor(
    private readonly db: SupabaseClient,
    private readonly bucket: string,
  ) {}

  async upload(path: string, bytes: Uint8Array, contentType: string) {
    // Tên file là UUID, không bao giờ ghi đè nên cache được lâu.
    const { error } = await this.db.storage.from(this.bucket).upload(path, bytes, { contentType, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(error.message);
  }

  async remove(paths: string[]) {
    if (paths.length === 0) return;
    const { error } = await this.db.storage.from(this.bucket).remove(paths);
    if (error) throw new Error(error.message);
  }

  publicUrl(path: string) {
    return this.db.storage.from(this.bucket).getPublicUrl(path).data.publicUrl;
  }
}
