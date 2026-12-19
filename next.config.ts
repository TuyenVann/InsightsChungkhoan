import type { NextConfig } from "next";

// STATIC_EXPORT=1 xuất ra thư mục out/ dạng HTML tĩnh, dùng cho bản xem trước.
const nextConfig: NextConfig = process.env.STATIC_EXPORT ? { output: "export" } : {};

export default nextConfig;
