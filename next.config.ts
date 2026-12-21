import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Ảnh upload lên Supabase Storage (sắp làm cho trang Khoảnh khắc).
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
    // Bản xuất tĩnh không có server tối ưu ảnh.
    unoptimized: Boolean(process.env.STATIC_EXPORT),
  },
  // Ảnh Khoảnh khắc được nén ở trình duyệt (~300 KB) rồi gửi qua server action; chặn cứng 4 MB ở service.
  // globalNotFound: app có hai root layout (tiếng Việt và /en) nên trang 404 chung nằm ở app/global-not-found.tsx.
  experimental: { serverActions: { bodySizeLimit: "5mb" }, globalNotFound: true },
  ...(process.env.STATIC_EXPORT ? { output: "export" as const } : {}),
};

export default nextConfig;
