import type { Metadata } from "next";

export const metadata: Metadata = { title: "Quản lý · Tuyển", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="admin min-h-screen text-[15px] leading-relaxed">{children}</div>;
}
