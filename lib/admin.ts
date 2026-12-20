import "server-only";
import { redirect } from "next/navigation";
import { hasSupabase, demoMode } from "./env";
import { authClient } from "./supabase/server";

export type AdminUser = { email: string; demo: boolean };

export const authReady = hasSupabase;

// Trả về admin đang đăng nhập, hoặc null. Admin là người có email trong bảng public.admins.
export async function getAdmin(): Promise<AdminUser | null> {
  if (demoMode) return { email: "demo (chưa nối Supabase)", demo: true };
  if (!authReady) return null;
  const supabase = await authClient();
  const { data } = await supabase.auth.getClaims();
  const email = String(data?.claims?.email ?? "").toLowerCase();
  if (!email) return null;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin === true ? { email, demo: false } : null;
}

// Chưa đăng nhập admin thì mọi trang /admin (trừ /admin/dang-nhap) đều đưa về trang chủ.
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdmin();
  if (!user) redirect("/");
  return user;
}
