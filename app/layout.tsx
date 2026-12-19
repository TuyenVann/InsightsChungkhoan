import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tuyển · Tuyển Insights",
  description: "Nhận định thị trường, chiến lược giao dịch và cộng đồng nhà đầu tư Tuyển Insights.",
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
