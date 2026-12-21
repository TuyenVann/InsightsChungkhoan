import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/container";
import { sectionByKey } from "@/modules/content/content.sections";
import { isTranslatable } from "@/modules/content/content.fields";
import { blankUntranslated } from "@/modules/content/content.i18n";
import { storageKey } from "@/modules/content/content.service";
import SectionEditor from "@/components/admin/SectionEditor";
import type { Locale } from "@/lib/i18n/locale";

export default async function EditSection({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ lang?: string }> }) {
  const [{ content: service }, { key }, { lang }] = await Promise.all([requireAdmin(), params, searchParams]);
  const section = sectionByKey(key);
  if (!section) notFound();
  const translatable = isTranslatable(section.root);
  const locale: Locale = lang === "en" && translatable ? "en" : "vi";

  // Đọc bản lưu một lần, dùng cho nội dung cả hai ngôn ngữ và cờ "đã sửa".
  const rows = await service.savedRows();
  const vi = (await service.getSiteContent("vi", rows))[section.key];
  const initial = locale === "en" ? blankUntranslated(section.root, (await service.getSiteContent("en", rows))[section.key], vi) : vi;
  const { defaults, ...meta } = section;
  const tab = (l: Locale, label: string) => (
    <Link
      href={l === "en" ? `?lang=en` : "?"}
      aria-current={locale === l ? "page" : undefined}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold ${locale === l ? "bg-accent text-white" : "text-ink hover:text-accent"}`}
    >
      {label}
    </Link>
  );
  return (
    <div className="max-w-3xl">
      <Link href="/admin/noi-dung" className="text-sm font-semibold text-muted hover:text-accent">
        ← Nội dung trang
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">{section.title}</h1>
      <p className="text-muted">{section.desc}</p>
      {translatable && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="a-card inline-flex gap-1 p-1" role="tablist" aria-label="Ngôn ngữ">
            {tab("vi", "Tiếng Việt")}
            {tab("en", "English")}
          </div>
          <p className="text-sm text-muted">
            {locale === "en"
              ? "Chỉ dịch chữ. Ô để trống dùng câu tiếng Việt; link, ảnh và thứ tự đi theo tab Tiếng Việt."
              : "Thêm, xoá, đổi thứ tự ở đây; tab English chỉ để dịch chữ."}
          </p>
        </div>
      )}
      {/* key theo ngôn ngữ: đổi tab thì dựng lại trình soạn với dữ liệu mới. */}
      <SectionEditor
        key={locale}
        section={meta}
        initial={initial}
        source={locale === "en" ? vi : undefined}
        locale={locale}
        edited={rows.has(storageKey(key, locale))}
      />
    </div>
  );
}
