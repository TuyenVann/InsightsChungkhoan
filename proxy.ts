import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Làm mới phiên đăng nhập Supabase cho các trang /admin. Việc kiểm tra quyền nằm ở lib/admin.ts.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

// /viet-bai (trình soạn) và /api/me (nút admin trên trang blog) cũng cần phiên còn hạn.
export const config = { matcher: ["/admin/:path*", "/viet-bai/:path*", "/quan-ly-blog/:path*", "/dang-nhap", "/api/me"] };
