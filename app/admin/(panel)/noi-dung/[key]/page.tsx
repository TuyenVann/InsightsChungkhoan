import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/container";
import { sectionByKey } from "@/modules/content/content.sections";
import SectionEditor from "@/components/admin/SectionEditor";

export default async function EditSection({ params }: { params: Promise<{ key: string }> }) {
  const [{ content: service }, { key }] = await Promise.all([requireAdmin(), params]);
  const section = sectionByKey(key);
  if (!section) notFound();
  // Đọc bản lưu một lần, dùng cho cả nội dung hiển thị và cờ "đã sửa".
  const rows = await service.savedRows();
  const content = await service.getSiteContent(rows);
  const value = (content as Record<string, unknown>)[key];
  const { defaults, ...meta } = section;
  return (
    <div className="max-w-3xl">
      <Link href="/admin/noi-dung" className="text-sm font-semibold text-muted hover:text-accent">← Nội dung trang</Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">{section.title}</h1>
      <p className="text-muted">{section.desc}</p>
      <SectionEditor section={meta} initial={value} edited={rows.has(key)} />
    </div>
  );
}
