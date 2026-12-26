import HomePage from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("vi", "home", "/tu-van");

export default function TuVan() {
  return <HomePage locale="vi" />;
}
