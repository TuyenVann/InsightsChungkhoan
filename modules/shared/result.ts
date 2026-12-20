// Kết quả của một thao tác nghiệp vụ: thành công kèm giá trị, hoặc thất bại kèm thông báo cho người dùng.
export type Result<T = void> = { ok: true; value: T } | { ok: false; error: string };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = (error: string): Result<never> => ({ ok: false, error });

/** Nguồn dữ liệu chưa được cấu hình (không có Supabase, không bật demo). */
export class ServiceUnavailableError extends Error {
  constructor(what = "Nguồn dữ liệu") {
    super(`${what} chưa được cấu hình`);
    this.name = "ServiceUnavailableError";
  }
}
