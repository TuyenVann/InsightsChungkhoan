import FeedPage from "@/components/blog/pages/FeedPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";

export const revalidate = 300;
export const metadata = blogMetadata("vi", "featured", "/noi-bat");

export default function Featured() {
  return <FeedPage locale="vi" tab="featured" />;
}
