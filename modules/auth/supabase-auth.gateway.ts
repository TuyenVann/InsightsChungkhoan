import type { SupabaseClient } from "@supabase/supabase-js";
import { fail, ok, type Result } from "../shared/result";
import type { AdminUser, AuthGateway } from "./auth.gateway";

/**
 * Supabase Auth. Quyền admin do hàm `is_admin()` trong database quyết định (bảng `admins`),
 * nên client không tự khai ai là admin được.
 */
export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly db: SupabaseClient) {}

  async currentAdmin(): Promise<AdminUser | null> {
    // getClaims xác minh chữ ký JWT; không tin dữ liệu phiên đọc thẳng từ cookie.
    const { data } = await this.db.auth.getClaims();
    const email = String(data?.claims?.email ?? "").toLowerCase();
    if (!email || !(await this.isAdmin())) return null;
    return { email, demo: false };
  }

  async signIn(email: string, password: string): Promise<Result> {
    const { error } = await this.db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) return fail("Email hoặc mật khẩu không đúng.");
    if (!(await this.isAdmin())) {
      await this.db.auth.signOut();
      return fail("Tài khoản này không có quyền quản lý.");
    }
    return ok(undefined);
  }

  async signOut(): Promise<void> {
    await this.db.auth.signOut();
  }

  private async isAdmin(): Promise<boolean> {
    const { data } = await this.db.rpc("is_admin");
    return data === true;
  }
}
