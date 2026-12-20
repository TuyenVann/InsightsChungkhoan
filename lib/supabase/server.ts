import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { env } from "../env";

// Client mang phiên đăng nhập trong cookie: Supabase biết ai đang gọi, RLS cho admin đọc/ghi.
export async function authClient() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Gọi từ Server Component thì không ghi cookie được; proxy.ts đã làm mới phiên.
        }
      },
    },
  });
}

// Client khách (không đăng nhập): chỉ làm được những gì RLS cho phép người lạ,
// tức là đọc nội dung trang và gửi form đăng ký. Không dùng cookie nên trang chủ vẫn tĩnh.
export const publicClient = () =>
  createClient(env.supabaseUrl, env.publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
