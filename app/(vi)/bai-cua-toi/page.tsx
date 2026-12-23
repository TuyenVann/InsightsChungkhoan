import type { Metadata } from "next";
import MyPostsPage, { type MyPostsTab } from "@/components/blog/pages/MyPostsPage";
import { requireAdmin } from "@/lib/container";
import type { PostSummary } from "@/modules/posts/post.types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bài của tôi · Insights Chứng Khoán", robots: { index: false, follow: false } };

const TABS: MyPostsTab[] = ["nhap", "hen-gio", "da-dang"];

export default async function MyPosts({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { posts } = await requireAdmin();
  const tab = (await searchParams).tab;
  let list: PostSummary[] = [];
  let error: string | undefined;
  try {
    list = await posts.listAll();
  } catch (e) {
    const msg = (e as Error).message;
    error = /posts/.test(msg) ? "DB chưa có bảng bài viết. Chạy lại supabase/schema.sql trên Supabase rồi tải lại trang." : msg;
  }
  return <MyPostsPage posts={list} tab={TABS.includes(tab as MyPostsTab) ? (tab as MyPostsTab) : "nhap"} error={error} now={Date.now()} />;
}
