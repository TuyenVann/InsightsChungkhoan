import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { env } from "../env";

// Client Supabase dùng phiên đăng nhập trong cookie (chỉ cho đăng nhập Admin).
export async function authClient() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.anonKey, {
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
