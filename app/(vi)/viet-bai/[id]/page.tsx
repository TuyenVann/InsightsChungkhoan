import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EditorPage from "@/components/blog/editor/EditorPage";
import { requireAdmin } from "@/lib/container";

// Đọc phiên đăng nhập mỗi lần mở, không bao giờ dựng sẵn.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sửa bài · Insights Chứng Khoán", robots: { index: false, follow: false } };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { posts } = await requireAdmin();
  const post = await posts.getForEdit(Number((await params).id));
  if (!post) notFound();
  return <EditorPage post={post} />;
}
