import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import Youtube from "@tiptap/extension-youtube";
import type { Extensions } from "@tiptap/core";

// Bộ extension DUY NHẤT cho cả trình soạn (client) lẫn trang đọc (server dựng HTML từ JSON):
// hai bên dùng cùng schema nên bài soạn thế nào thì hiện đúng thế ấy.
// Link chỉ nhận http(s), mailto và đường dẫn nội bộ ("/ma/HPG" là chip mã cổ phiếu).
export const postExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto"], defaultProtocol: "https" },
    underline: false,
  }),
  Image.configure({ inline: false, allowBase64: false }),
  TableKit.configure({ table: { resizable: false } }),
  // Video YouTube: chỉ nhận link YouTube, dùng youtube-nocookie để không gắn cookie theo dõi khi người đọc chưa bấm xem.
  Youtube.configure({ nocookie: true, modestBranding: true, width: 680, height: 383 }),
];
