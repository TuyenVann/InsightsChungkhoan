import type { Result } from "../shared/result";

export type AdminUser = { email: string; demo: boolean };

/** Đăng nhập và xác định admin. Đổi nhà cung cấp auth chỉ cần thêm một class. */
export interface AuthGateway {
  /** Người đang đăng nhập nếu là admin, ngược lại null. */
  currentAdmin(): Promise<AdminUser | null>;
  signIn(email: string, password: string): Promise<Result>;
  signOut(): Promise<void>;
}
