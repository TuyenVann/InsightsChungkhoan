import type { Metadata } from "next";
import StatsPage from "@/components/blog/manage/StatsPage";
import { loadPosts } from "@/components/blog/manage/load-posts";
import { requireAdmin } from "@/lib/container";
import { STATS_RANGES } from "@/modules/posts/post.stats";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thống kê · Insights Chứng Khoán", robots: { index: false, follow: false } };

export default async function Stats({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  const { posts, postStats } = await requireAdmin();
  const days = Number((await searchParams).ngay);
  const range = STATS_RANGES.find((r) => r === days) ?? 30;
  const { list, error } = await loadPosts(posts);
  if (error) return <StatsPage range={range} error={error} />;
  try {
    return <StatsPage range={range} stats={await postStats.overview(list, range)} />;
  } catch (e) {
    console.error("posts: không đọc được thống kê,", (e as Error).message);
    return <StatsPage range={range} error="Chưa đọc được số liệu. Nếu DB chưa có bảng post_views_daily, chạy lại supabase/schema.sql trên Supabase rồi tải lại trang." />;
  }
}
