// Đọc cấu hình từ biến môi trường. Không có Supabase mà đang chạy dev thì bật chế độ demo:
// dữ liệu lưu vào thư mục .data/ trên máy và vào Admin không cần đăng nhập.
export const env = {
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  anonKey: process.env.SUPABASE_ANON_KEY ?? "",
  serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  adminEmails: (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
};

export const hasSupabase = Boolean(env.supabaseUrl && env.serviceKey);
export const demoMode = !hasSupabase && process.env.NODE_ENV !== "production";
