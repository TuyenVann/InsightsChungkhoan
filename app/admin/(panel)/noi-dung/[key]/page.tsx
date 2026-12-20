import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sectionByKey } from "@/content/sections";
import { getSiteContent } from "@/lib/content";
import { listContent } from "@/lib/store";
import SectionEditor from "@/components/admin/SectionEditor";

export default async function EditSection({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  const section = sectionByKey(key);
  if (!section) notFound();
  const [content, rows] = await Promise.all([getSiteContent(), listContent()]);
  const value = (content as Record<string, unknown>)[key];
  const { defaults, ...meta } = section;
  return (
    <div className="max-w-3xl">
      <Link href="/admin/noi-dung" className="text-sm font-semibold text-muted hover:text-accent">← Nội dung trang</Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">{section.title}</h1>
      <p className="text-muted">{section.desc}</p>
      <SectionEditor section={meta} initial={value} edited={rows.some((r) => r.key === key)} />
    </div>
  );
}
