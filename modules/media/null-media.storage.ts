import { ServiceUnavailableError } from "../shared/result";
import type { MediaStorage } from "./media.storage";

/** Chưa cấu hình kho ảnh: không ghi được. */
export class NullMediaStorage implements MediaStorage {
  async upload(): Promise<void> {
    throw new ServiceUnavailableError("Kho ảnh");
  }
  async remove(): Promise<void> {
    throw new ServiceUnavailableError("Kho ảnh");
  }
  publicUrl(p: string) {
    return p;
  }
}
