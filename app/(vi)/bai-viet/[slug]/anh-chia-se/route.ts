import { postOgImage } from "@/lib/og/post-og";

// Ảnh chia sẻ tự tạo từ tiêu đề, cho bài không có ảnh bìa. Không dùng file opengraph-image vì ở bản preview của Vercel (staging)
// Next luôn gắn địa chỉ nhánh git, bỏ qua metadataBase.
export const revalidate = 300;
export const generateStaticParams = () => [];

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return postOgImage((await params).slug);
}
