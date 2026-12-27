import type { Metadata } from "next";
import RootDocument from "@/components/RootDocument";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Bùi Văn Tuyển · Stock advisor, investor, ALC",
  description: "Bùi Văn Tuyển: stock advisor at SSI, investor, former software developer and the ALC – Anh Lính Chì sports brand.",
};

// Root layout tiếng Anh (/en/...). Chuyển giữa hai root layout là tải lại trang, đúng ý khi đổi ngôn ngữ.
export default function EnLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
