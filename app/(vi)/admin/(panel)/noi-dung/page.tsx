import Link from "next/link";
import { requireAdmin } from "@/lib/container";
import { SECTION_PAGES, sections } from "@/modules/content/content.sections";
import { fmtTime } from "@/modules/signups/signup.format";
import { isTranslatable } from "@/modules/content/content.fields";
import { storageKey } from "@/modules/content/content.service";

export default async function ContentList() {
  const { content } = await requireAdmin();
  const rows = await content.savedRows();
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Nội dung trang</h1>
      <p className="text-muted">Chọn phần muốn sửa, theo từng trang. Lưu xong là trang cập nhật ngay.</p>
      {SECTION_PAGES.map((g) => (
        <section key={g.page} className="mt-10">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-lg font-bold text-ink">{g.title}</h2>
            <span className="text-sm text-muted">{g.desc}</span>
            {g.href && g.page !== "shared" && (
              <a href={g.href} target="_blank" className="text-sm font-semibold text-accent">
                Xem trang ↗
              </a>
            )}
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sections
              .filter((s) => s.page === g.page)
              .map((s) => {
                const row = rows.get(s.key);
                const en = isTranslatable(s.root) ? rows.get(storageKey(s.key, "en")) : undefined;
                return (
                  <li key={s.key}>
                    <Link href={`/admin/noi-dung/${s.key}`} className="a-card flex h-full flex-col p-5 hover:border-accent">
                      <span className="font-bold text-ink">{s.title}</span>
                      <span className="mt-1 flex-1 text-sm text-muted">{s.desc}</span>
                      <span className={`mt-4 text-xs font-semibold ${row ? "text-accent" : "text-muted"}`}>
                        {row ? `Đã sửa ${fmtTime(row.updated_at)}` : "Đang dùng nội dung mặc định"}
                      </span>
                      {isTranslatable(s.root) && (
                        <span className={`mt-1 text-xs font-semibold ${en ? "text-accent" : "text-muted"}`}>
                          EN: {en ? `đã dịch ${fmtTime(en.updated_at)}` : "bản dịch mặc định"}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
