import SearchPage from "@/components/blog/pages/SearchPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";

// Kết quả theo từ khoá nên trang này chạy động, không cache.
export const metadata = { ...blogMetadata("vi", "search", "/tim"), robots: { index: false, follow: true } };

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const q = (await searchParams).q;
  return <SearchPage locale="vi" q={Array.isArray(q) ? q[0] ?? "" : q ?? ""} />;
}
