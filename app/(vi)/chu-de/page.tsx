import { FacetIndexPage } from "@/components/blog/pages/ListPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";

export const revalidate = 300;
export const metadata = blogMetadata("vi", "topics", "/chu-de");

export default function Topics() {
  return <FacetIndexPage locale="vi" kind="tags" />;
}
