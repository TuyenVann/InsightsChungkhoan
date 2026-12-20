import { ServiceUnavailableError } from "../shared/result";
import type { ContentRepository } from "./content.repository";

/** Khi chưa cấu hình nguồn dữ liệu: đọc ra rỗng (trang dùng mặc định), ghi thì báo lỗi. */
export class NullContentRepository implements ContentRepository {
  async list() {
    return [];
  }
  async upsert(): Promise<void> {
    throw new ServiceUnavailableError();
  }
  async remove(): Promise<void> {
    throw new ServiceUnavailableError();
  }
}
