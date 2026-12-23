import type { Metadata } from "next";
import EditorPage from "@/components/blog/editor/EditorPage";
import { requireAdmin } from "@/lib/container";

// Đọc phiên đăng nhập mỗi lần mở, không bao giờ dựng sẵn.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Viết bài · Insights Chứng Khoán", robots: { index: false, follow: false } };

// Bài mới. Lần tự lưu đầu tiên tạo bản nháp và đổi địa chỉ sang /viet-bai/<id>.
export default async function NewPost() {
  await requireAdmin();
  return <EditorPage post={null} />;
}
