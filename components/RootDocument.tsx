import { Dancing_Script, Josefin_Sans } from "next/font/google";
import type { Locale } from "@/lib/i18n/locale";
import { HISTORY_KEY } from "@/modules/feed/reading-history";
import "@/app/globals.css";

// Khung <html> dùng chung cho hai root layout (tiếng Việt và /en), để mỗi ngôn ngữ có đúng thuộc tính lang khi dựng tĩnh.
// next/font tự host font cùng domain, preload và chống nhảy layout.
const sans = Josefin_Sans({ subsets: ["latin", "vietnamese"], weight: ["300", "400", "600", "700"], variable: "--font-josefin" });
const hand = Dancing_Script({ subsets: ["latin", "vietnamese"], weight: ["500", "700"], variable: "--font-dancing" });

// Áp dụng giao diện sáng/tối (cùng trạng thái menu trái của blog, và dấu "đã đọc bài" để danh sách chờ xếp xong mới hiện) trước khi trang hiện ra để không bị nháy.
const themeScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark');if(localStorage.getItem('blog-nav')==='closed')d.dataset.nav='closed';if(localStorage.getItem('${HISTORY_KEY}'))d.dataset.reader=''}catch(e){}})()`;

export default function RootDocument({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return (
    // data-scroll-behavior: đổi trang thì về đầu trang ngay, không chạy hiệu ứng cuộn mượt của globals.css (Next 16).
    <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning className={`${sans.variable} ${hand.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
