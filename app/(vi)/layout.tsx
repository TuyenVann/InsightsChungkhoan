import type { Metadata } from "next";
import RootDocument from "@/components/RootDocument";

export const metadata: Metadata = {
  title: "Bùi Văn Tuyển · Developer, nhà đầu tư, ALC",
  description: "Portfolio của Bùi Văn Tuyển: lập trình, đầu tư chứng khoán cùng Tuyển Insights và hành trình thể thao ALC – Anh Lính Chì.",
};

// Root layout tiếng Việt: trang chủ, /tuyen, /tuyen/khoanh-khac và Admin. Bản tiếng Anh ở app/(en).
export default function ViLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="vi">{children}</RootDocument>;
}
