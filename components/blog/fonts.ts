import { Inter_Tight, Source_Serif_4 } from "next/font/google";

// Font riêng của blog (đều có bộ chữ tiếng Việt). next/font tự host, chỉ tải trên trang blog.
// Inter Tight cho tiêu đề và giao diện (khít, gần cảm giác đọc báo dài); Source Serif 4 cho thân bài.
export const sans = Inter_Tight({ subsets: ["latin", "vietnamese"], variable: "--font-blog-sans", display: "swap" });
export const serif4 = Source_Serif_4({ subsets: ["latin", "vietnamese"], style: ["normal", "italic"], variable: "--font-serif4", display: "swap" });
