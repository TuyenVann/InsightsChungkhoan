import FeedPage from "@/components/blog/pages/FeedPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";

// Trang chủ = blog. Dựng tĩnh, làm mới mỗi 5 phút (bài hẹn giờ tự hiện) và ngay khi lưu bài trong Admin.
export const revalidate = 300;
export const metadata = blogMetadata("vi", "home", "/");

export default function BlogHome() {
  return <FeedPage locale="vi" tab="for-you" />;
}
