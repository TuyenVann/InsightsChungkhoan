import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { MediaStorage } from "./media.storage";

/** Chế độ demo: lưu ảnh vào public/uploads/<thư mục> để next dev phục vụ luôn. */
export class LocalMediaStorage implements MediaStorage {
  private readonly root: string;

  constructor(private readonly folder: string) {
    this.root = path.join(process.cwd(), "public", "uploads", folder);
  }

  private resolve(p: string) {
    const full = path.resolve(this.root, p);
    if (!full.startsWith(this.root + path.sep)) throw new Error("Đường dẫn file không hợp lệ");
    return full;
  }

  async upload(p: string, bytes: Uint8Array) {
    const full = this.resolve(p);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, bytes, { flag: "wx" });
  }

  async remove(paths: string[]) {
    await Promise.all(paths.map((p) => fs.rm(this.resolve(p), { force: true })));
  }

  publicUrl(p: string) {
    return `/uploads/${this.folder}/${p}`;
  }
}
