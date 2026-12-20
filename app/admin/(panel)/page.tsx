import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { listSignups, listContent } from "@/lib/store";
import { sections } from "@/content/sections";
import { fmtTime, statusLabel, statusTone } from "@/lib/format";

export default async function Dashboard() {
  await requireAdmin();
  const [signups, content] = await Promise.all([listSignups(), listContent()]);
  const weekAgo = Date.now() - 7 * 864e5;
  const stats = [
    { label: "Đăng ký mới chưa xử lý", value: signups.filter((s) => s.status === "new").length, href: "/admin/dang-ky?status=new" },
    { label: "Đăng ký 7 ngày qua", value: signups.filter((s) => +new Date(s.created_at) > weekAgo).length, href: "/admin/dang-ky" },
    { label: "Tổng số đăng ký", value: signups.length, href: "/admin/dang-ky" },
    { label: "Phần nội dung đã sửa", value: `${content.length}/${sections.length}`, href: "/admin/noi-dung" },
  ];
  const recentEdits = [...content].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 4);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-bold text-ink">Chào Tuyển 👋</h1>
        <p className="text-muted">Tình hình trang của bạn hôm nay.</p>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="a-card p-5 hover:border-accent">
            <p className="text-3xl font-bold text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="a-card overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="font-bold text-ink">Đăng ký gần đây</h2>
            <Link href="/admin/dang-ky" className="text-sm font-semibold text-accent">Xem tất cả</Link>
          </div>
          {signups.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">Chưa có ai đăng ký. Khi khách gửi form Liên hệ, tên họ sẽ hiện ở đây và bạn nhận email báo.</p>
          ) : (
            <ul className="mt-3">
              {signups.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-t border-ink/10 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{s.name}</p>
                    <p className="text-sm text-muted">{s.interest} · {fmtTime(s.created_at)}</p>
                  </div>
                  <span className={`a-pill ${statusTone[s.status]}`}>{statusLabel[s.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="a-card p-5">
          <h2 className="font-bold text-ink">Sửa nhanh</h2>
          <ul className="mt-3 space-y-1">
            {["profile", "tiers", "experience", "contact"].map((k) => {
              const s = sections.find((x) => x.key === k)!;
              return (
                <li key={k}>
                  <Link href={`/admin/noi-dung/${k}`} className="a-nav">{s.title}</Link>
                </li>
              );
            })}
          </ul>
          {recentEdits.length > 0 && (
            <>
              <h3 className="mt-6 text-xs font-bold uppercase tracking-wide text-muted">Sửa gần nhất</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {recentEdits.map((r) => (
                  <li key={r.key} className="flex justify-between gap-3">
                    <span className="text-ink">{sections.find((s) => s.key === r.key)?.title ?? r.key}</span>
                    <span className="text-muted">{fmtTime(r.updated_at)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
