import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");

/**
 * Bảng dữ liệu lưu trong một file JSON, chỉ dùng cho chế độ demo trên máy.
 * Các lần ghi được xếp hàng tuần tự để hai request cùng lúc không ghi đè lên nhau.
 */
export class JsonFileStore<T> {
  private readonly file: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(name: string) {
    this.file = path.join(DATA_DIR, `${name}.json`);
  }

  async read(): Promise<T[]> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as T[];
    } catch {
      return [];
    }
  }

  /** Đọc, biến đổi rồi ghi lại trong một lượt; trả về giá trị do `fn` tạo ra. */
  update<R>(fn: (rows: T[]) => { rows: T[]; result: R }): Promise<R> {
    const run = this.queue.then(async () => {
      const { rows, result } = fn(await this.read());
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(this.file, JSON.stringify(rows, null, 2));
      return result;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }
}
