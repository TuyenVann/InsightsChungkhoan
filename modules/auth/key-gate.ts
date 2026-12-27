import type { SupabaseClient } from "@supabase/supabase-js";

/** Cửa vào cho công cụ tự động: chỉ có một khoá, không có trang đăng nhập. */
export interface KeyGate {
  /** true nếu khoá đúng. Lỗi kết nối thì ném ra, không coi là sai khoá. */
  enter(key: string): Promise<boolean>;
  leave(): Promise<void>;
}

/** Đuôi .invalid không ai mua được, nên không ai nhận được mail đặt lại mật khẩu của tài khoản này. */
export const POST_BOT_EMAIL = "bot-dang-bai@insights.invalid";
const MIN_KEY_LENGTH = 32;

/** Khoá là mật khẩu của tài khoản bot trong Supabase Auth, nên web không phải lưu khoá ở đâu cả. */
export class SupabaseKeyGate implements KeyGate {
  constructor(private readonly db: SupabaseClient) {}

  async enter(key: string) {
    if (key.length < MIN_KEY_LENGTH) return false;
    const { error } = await this.db.auth.signInWithPassword({ email: POST_BOT_EMAIL, password: key });
    if (!error) return true;
    if (error.code === "invalid_credentials") return false;
    throw new Error(error.message);
  }

  async leave() {
    await this.db.auth.signOut({ scope: "local" });
  }
}

/** Chế độ demo trên máy: khoá cố định, chỉ để chạy thử. */
export class DemoKeyGate implements KeyGate {
  async enter(key: string) {
    return key === "khoa-demo";
  }
  async leave() {}
}

export class DisabledKeyGate implements KeyGate {
  async enter() {
    return false;
  }
  async leave() {}
}
