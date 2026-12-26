import HomePage from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("en", "home", "/tu-van");

export default function TuVan() {
  return <HomePage locale="en" />;
}
