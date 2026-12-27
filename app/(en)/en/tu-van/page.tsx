import HomePage from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("en", "home", "/tu-van");

// Bài hẹn giờ tới lúc đăng thì tự vào phần bài đề xuất.
export const revalidate = 300;

export default function TuVan() {
  return <HomePage locale="en" />;
}
