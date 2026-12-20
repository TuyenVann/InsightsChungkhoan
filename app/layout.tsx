import type { Metadata } from "next";
import { Dancing_Script, Josefin_Sans } from "next/font/google";
import "./globals.css";

// next/font tự host font cùng domain, preload và chống nhảy layout; thay cho @import Google Fonts (chặn render).
const sans = Josefin_Sans({ subsets: ["latin", "vietnamese"], weight: ["300", "400", "600", "700"], variable: "--font-josefin" });
const hand = Dancing_Script({ subsets: ["latin", "vietnamese"], weight: ["500", "700"], variable: "--font-dancing" });

export const metadata: Metadata = {
  title: "Bùi Văn Tuyển · Developer, nhà đầu tư, ALC",
  description: "Portfolio của Bùi Văn Tuyển: lập trình, đầu tư chứng khoán cùng Tuyển Insights và hành trình thể thao ALC – Anh Lính Chì.",
};

// Áp dụng giao diện sáng/tối trước khi trang hiện ra để không bị nháy.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${sans.variable} ${hand.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
