// Địa chỉ gốc của trang (link tuyệt đối cho chia sẻ, sitemap, RSS). Có tên miền thì đặt NEXT_PUBLIC_SITE_URL trên Vercel.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
