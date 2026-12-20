import { fail, type Result } from "../shared/result";
import type { AdminUser, AuthGateway } from "./auth.gateway";

/** Chế độ demo trên máy: luôn là admin, không cần đăng nhập. */
export class DemoAuthGateway implements AuthGateway {
  async currentAdmin(): Promise<AdminUser> {
    return { email: "demo (chưa nối Supabase)", demo: true };
  }
  async signIn(): Promise<Result> {
    return fail("Chế độ demo không cần đăng nhập.");
  }
  async signOut(): Promise<void> {}
}

/** Chưa cấu hình: không ai là admin. */
export class DisabledAuthGateway implements AuthGateway {
  async currentAdmin(): Promise<null> {
    return null;
  }
  async signIn(): Promise<Result> {
    return fail("Chưa cấu hình Supabase trên máy chủ.");
  }
  async signOut(): Promise<void> {}
}
