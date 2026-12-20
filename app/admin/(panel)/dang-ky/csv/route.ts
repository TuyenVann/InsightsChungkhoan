import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import { listSignups } from "@/lib/store";
import { fmtTime, statusLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

const cell = (v: string) => {
  const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; // chặn công thức khi mở bằng Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await getAdmin())) redirect("/");
  const rows = await listSignups();
  const head = ["Thời gian", "Họ tên", "Điện thoại", "Quan tâm", "Lời nhắn", "Trạng thái", "Ghi chú"];
  const lines = rows.map((s) =>
    [fmtTime(s.created_at), s.name, s.phone, s.interest, s.note ?? "", statusLabel[s.status] ?? s.status, s.admin_note ?? ""]
      .map(cell)
      .join(","),
  );
  const body = "\uFEFF" + [head.map(cell).join(","), ...lines].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dang-ky-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
