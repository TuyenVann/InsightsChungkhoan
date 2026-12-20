// Đọc cấu hình từ biến môi trường. Chỉ cần URL và publishable key của Supabase:
// quyền đọc/ghi do policy RLS trong database quyết định (xem supabase/schema.sql).
// Chế độ demo (Admin không cần đăng nhập, dữ liệu lưu vào .data/) chỉ bật khi tự chạy `npm run dev:demo`
// trên máy và chưa có Supabase. Thiếu cấu hình mà không bật demo thì Admin vẫn chuyển về trang chủ.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
};

export const hasSupabase = Boolean(env.supabaseUrl && env.publishableKey);
export const demoMode = !hasSupabase && process.env.NODE_ENV !== "production" && process.env.ADMIN_DEMO === "1";
