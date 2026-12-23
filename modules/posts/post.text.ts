import { slugify, type PostDoc, type PostNode } from "./post.types";

// Đọc nội dung bài (JSON Tiptap) mà không cần Tiptap: lấy chữ thuần, đếm phút đọc, mục lục.

type JNode = PostNode;

// Khối chứa chữ (đoạn, tiêu đề) nối các mẩu chữ liền nhau, giống textContent của ProseMirror ("Kế" + **"t"** = "Kết").
const INLINE_PARENTS = new Set(["paragraph", "heading", "codeBlock"]);

function textOf(node: JNode): string {
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(textOf).join(INLINE_PARENTS.has(node.type ?? "") ? "" : " ");
}

export const docText = (doc: PostDoc) => textOf(doc as JNode).replace(/\s+/g, " ").trim();

/** Tiếng Việt đọc khoảng 200 từ/phút; ảnh tính thêm 10 giây. */
export function readingMinutes(doc: PostDoc): number {
  const words = docText(doc).split(" ").filter(Boolean).length;
  let images = 0;
  const walk = (n: JNode) => {
    if (n.type === "image") images++;
    n.content?.forEach(walk);
  };
  walk(doc as JNode);
  return Math.max(1, Math.round(words / 200 + images / 6));
}

export type TocItem = { id: string; text: string; level: 2 | 3 };

/** Tạo id cho tiêu đề theo thứ tự xuất hiện; trùng thì thêm -2, -3. Trang đọc gọi đúng hàm này nên id khớp mục lục. */
export function headingIdFactory() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text) || "muc";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
}

export function tableOfContents(doc: PostDoc): TocItem[] {
  const id = headingIdFactory();
  return ((doc.content ?? []) as JNode[])
    .filter((n) => n.type === "heading")
    .map((n) => {
      const text = textOf(n).trim();
      return { id: id(text), text, level: (n.attrs?.level === 3 ? 3 : 2) as 2 | 3 };
    })
    .filter((h) => h.text);
}

/** Ảnh đầu tiên trong bài, dùng làm ảnh bìa dự phòng. */
export function firstImage(doc: PostDoc): string | null {
  let found: string | null = null;
  const walk = (n: JNode) => {
    if (found) return;
    if (n.type === "image" && typeof n.attrs?.src === "string") found = n.attrs.src;
    n.content?.forEach(walk);
  };
  walk(doc as JNode);
  return found;
}
