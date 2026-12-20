import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bùi Văn Tuyển · Developer, nhà đầu tư, ALC",
  description: "Portfolio của Bùi Văn Tuyển: lập trình, đầu tư chứng khoán cùng Tuyển Insights và hành trình thể thao ALC – Anh Lính Chì.",
};

// Áp dụng giao diện sáng/tối trước khi trang hiện ra để không bị nháy.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
