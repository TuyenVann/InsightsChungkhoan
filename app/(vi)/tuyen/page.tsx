import PortfolioPage from "@/components/pages/PortfolioPage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("vi", "portfolio", "/tuyen");

export default function Portfolio() {
  return <PortfolioPage locale="vi" />;
}
