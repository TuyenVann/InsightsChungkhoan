import { ServiceUnavailableError } from "../shared/result";
import type { MomentRepository } from "./moment.repository";

/** Chưa cấu hình: trang Khoảnh khắc hiện trống, Admin báo chưa sẵn sàng khi ghi. */
export class NullMomentRepository implements MomentRepository {
  private fail(): never {
    throw new ServiceUnavailableError("Khoảnh khắc");
  }
  async list() {
    return [];
  }
  async create() {
    return this.fail();
  }
  async update() {
    return this.fail();
  }
  async remove() {
    return this.fail();
  }
}
