import { FacetIndexPage } from "@/components/blog/pages/ListPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";

export const revalidate = 300;
export const metadata = blogMetadata("vi", "symbols", "/ma");

export default function Symbols() {
  return <FacetIndexPage locale="vi" kind="symbols" />;
}
