import { ServiceUnavailableError } from "../shared/result";
import type { SignupRepository } from "./signup.repository";

/** Khi chưa cấu hình nguồn dữ liệu: mọi thao tác đều báo chưa sẵn sàng. */
export class NullSignupRepository implements SignupRepository {
  private fail(): never {
    throw new ServiceUnavailableError("Danh sách đăng ký");
  }
  async create() {
    return this.fail();
  }
  async list() {
    return this.fail();
  }
  async stats() {
    return this.fail();
  }
  async update() {
    return this.fail();
  }
}
