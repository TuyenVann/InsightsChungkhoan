import HomePage from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("en", "home", "/");

export default function Home() {
  return <HomePage locale="en" />;
}
