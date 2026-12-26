import { postOgImage } from "@/lib/og/post-og";

// Ảnh chia sẻ tự tạo từ tiêu đề; bài có ảnh bìa thì generateMetadata dùng ảnh bìa thay cho ảnh này.
export const alt = "Insights Chứng Khoán";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return postOgImage((await params).slug);
}
