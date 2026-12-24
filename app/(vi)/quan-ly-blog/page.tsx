import type { Metadata } from "next";
import ManagePostsPage from "@/components/blog/manage/ManagePostsPage";
import { isManageTab } from "@/components/blog/manage/manage.types";
import { loadPosts } from "@/components/blog/manage/load-posts";
import { requireAdmin } from "@/lib/container";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bài viết của tôi · Insights Chứng Khoán", robots: { index: false, follow: false } };

export default async function ManagePosts({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { posts, postStats } = await requireAdmin();
  const { tab } = await searchParams;
  // Thiếu số liệu theo ngày thì danh sách bài vẫn phải dùng được.
  const [{ list, error }, week] = await Promise.all([
    loadPosts(posts),
    postStats.lastWeek().catch((e: Error) => (console.error("posts: không đọc được lượt xem theo ngày,", e.message), null)),
  ]);
  return <ManagePostsPage posts={list} week={week} tab={isManageTab(tab) ? tab : "nhap"} error={error} now={Date.now()} />;
}
