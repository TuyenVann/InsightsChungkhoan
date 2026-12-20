// Đọc cấu hình từ biến môi trường. Chỉ cần URL và publishable key của Supabase:
// quyền đọc/ghi do policy RLS trong database quyết định (xem supabase/schema.sql).
// Không có Supabase mà đang chạy dev thì bật chế độ demo: dữ liệu lưu vào .data/, vào Admin không cần đăng nhập.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
};

export const hasSupabase = Boolean(env.supabaseUrl && env.publishableKey);
export const demoMode = !hasSupabase && process.env.NODE_ENV !== "production";
