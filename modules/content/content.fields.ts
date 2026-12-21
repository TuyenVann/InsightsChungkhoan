// Mô tả kiểu trường của trình soạn nội dung. File này không import zod hay dữ liệu mặc định,
// nên component phía trình duyệt (SectionEditor) import được mà không kéo theo gói nặng.

export type Field =
  // shared: chữ không dịch (tên riêng, đường dẫn ảnh, link nội bộ). Bản tiếng Anh luôn lấy giá trị tiếng Việt.
  | { type: "text" | "textarea" | "url"; key: string; label: string; help?: string; optional?: boolean; shared?: boolean }
  | { type: "bool"; key: string; label: string; help?: string }
  | { type: "select"; key: string; label: string; options: { value: string; label: string }[]; help?: string }
  | { type: "strings"; key: string; label: string; help?: string; multiline?: boolean; shared?: boolean }
  | { type: "list"; key: string; label: string; help?: string; itemLabel: string; titleKey?: string; fields: Field[] }
  | { type: "group"; key: string; label: string; help?: string; fields: Field[] };

// Giá trị trống cho một mục mới trong danh sách.
export function emptyValue(f: Field): unknown {
  switch (f.type) {
    case "bool":
      return false;
    case "select":
      return f.options[0]?.value ?? "";
    case "strings":
    case "list":
      return [];
    case "group":
      return Object.fromEntries(f.fields.map((x) => [x.key, emptyValue(x)]));
    default:
      return "";
  }
}

/** Trường có chữ cần dịch sang tiếng Anh (link, ảnh, bật/tắt, lựa chọn thì dùng chung). */
export function isTranslatable(f: Field): boolean {
  switch (f.type) {
    case "text":
    case "textarea":
    case "strings":
      return !f.shared;
    case "list":
    case "group":
      return f.fields.some(isTranslatable);
    default:
      return false;
  }
}
