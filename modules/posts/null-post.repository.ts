import { ServiceUnavailableError } from "../shared/result";
import type { PostRepository } from "./post.repository";

/** Chưa cấu hình: blog hiện trống, Admin báo chưa sẵn sàng khi ghi. */
export class NullPostRepository implements PostRepository {
  private fail(): never {
    throw new ServiceUnavailableError("Blog");
  }
  async listPublished() {
    return [];
  }
  async getPublished() {
    return null;
  }
  async facets() {
    return [];
  }
  async incrementViews() {}
  async listAll() {
    return this.fail();
  }
  async getById() {
    return this.fail();
  }
  async slugTaken() {
    return this.fail();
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
  async viewsSince() {
    return this.fail();
  }
  async firstViewDay() {
    return this.fail();
  }
}
