// Địa chỉ gốc của trang (link tuyệt đối cho chia sẻ, ảnh xem trước, sitemap, RSS). Có tên miền thì đặt NEXT_PUBLIC_SITE_URL trên Vercel (chỉ môi trường Production).
// Staging dùng địa chỉ của chính nó: bài trên staging chưa chắc có trên production, trỏ sang đó là 404.
const STAGING_URL = "https://staging-insightschungkhoan.vercel.app";
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const isStaging = process.env.VERCEL_GIT_COMMIT_REF === "staging";
export const SITE_URL = (isStaging ? STAGING_URL : process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
