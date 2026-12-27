import "server-only";
import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { env } from "../env";

/**
 * Client mang phiên đăng nhập trong cookie, để RLS nhận ra admin.
 * Tạo mới cho mỗi request (theo khuyến cáo của @supabase/ssr); container gói nó trong React cache.
 */
export async function createAuthClient(): Promise<SupabaseClient> {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Component không ghi được cookie; proxy.ts đã làm mới phiên.
        }
      },
    },
  });
}

let anon: SupabaseClient | undefined;
/** Client khách, không đọc cookie nên trang dùng nó vẫn dựng tĩnh được. Dùng chung một instance. */
export function getPublicClient(): SupabaseClient {
  return (anon ??= createClient(env.supabaseUrl, env.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));
}

/** Phiên riêng cho một lần gọi API của công cụ tự động; không đụng cookie, không dùng chung với client khách. */
export const createSessionClient = (): SupabaseClient =>
  createClient(env.supabaseUrl, env.publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
