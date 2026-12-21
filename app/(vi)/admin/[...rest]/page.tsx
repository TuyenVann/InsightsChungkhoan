import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/container";

// Đường dẫn /admin/... không tồn tại: người lạ về trang chủ, admin thấy trang 404.
export default async function UnknownAdminPage() {
  await requireAdmin();
  notFound();
}
