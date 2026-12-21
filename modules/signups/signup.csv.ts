import { STATUS_LABEL, fmtTime } from "./signup.format";
import type { Signup } from "./signup.types";

// Thêm dấu ' trước giá trị bắt đầu bằng = + - @ để Excel không chạy nó như công thức.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

const HEADER = ["Thời gian", "Họ tên", "Điện thoại", "Email", "Quan tâm", "Lời nhắn", "Trạng thái", "Ghi chú"];

/** CSV có BOM để Excel đọc đúng tiếng Việt. */
export function signupsToCsv(rows: Signup[]): string {
  const lines = [HEADER.map(cell).join(",")];
  for (const s of rows) {
    lines.push(
      [fmtTime(s.created_at), s.name, s.phone ?? "", s.email ?? "", s.interest, s.note ?? "", STATUS_LABEL[s.status], s.admin_note ?? ""]
        .map(cell)
        .join(","),
    );
  }
  return "\uFEFF" + lines.join("\r\n");
}
