import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { sections } from "@/content/sections";
import { listContent } from "@/lib/store";
import { fmtTime } from "@/lib/format";

export default async function ContentList() {
  await requireAdmin();
  const rows = await listContent();
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Nội dung trang</h1>
      <p className="text-muted">Chọn phần muốn sửa. Lưu xong là trang chủ cập nhật ngay.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((s) => {
          const row = rows.find((r) => r.key === s.key);
          return (
            <li key={s.key}>
              <Link href={`/admin/noi-dung/${s.key}`} className="a-card flex h-full flex-col p-5 hover:border-accent">
                <span className="font-bold text-ink">{s.title}</span>
                <span className="mt-1 flex-1 text-sm text-muted">{s.desc}</span>
                <span className={`mt-4 text-xs font-semibold ${row ? "text-accent" : "text-muted"}`}>
                  {row ? `Đã sửa ${fmtTime(row.updated_at)}` : "Đang dùng nội dung mặc định"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
