import "server-only";
import { redirect } from "next/navigation";
import { env, hasSupabase, demoMode } from "./env";
import { authClient } from "./supabase/server";

export type AdminUser = { email: string; demo: boolean };

export const authReady = hasSupabase && Boolean(env.anonKey) && env.adminEmails.length > 0;

// Trả về admin đang đăng nhập, hoặc null. Chỉ email nằm trong ADMIN_EMAILS mới là admin.
export async function getAdmin(): Promise<AdminUser | null> {
  if (demoMode) return { email: "demo (chưa nối Supabase)", demo: true };
  if (!authReady) return null;
  const supabase = await authClient();
  const { data } = await supabase.auth.getClaims();
  const email = String(data?.claims?.email ?? "").toLowerCase();
  return email && env.adminEmails.includes(email) ? { email, demo: false } : null;
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdmin();
  if (!user) redirect("/admin/dang-nhap");
  return user;
}
