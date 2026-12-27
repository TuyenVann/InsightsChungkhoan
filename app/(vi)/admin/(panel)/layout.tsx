import Link from "next/link";
import { requireAdmin } from "@/lib/container";
import { signOut } from "@/lib/actions/admin";
import Nav from "@/components/admin/Nav";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, signups } = await requireAdmin();
  const newCount = (await signups.stats()).byStatus.new;
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-ink/10 p-5 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="leading-tight">
            <span className="font-hand text-2xl text-ink">Tuyển</span>
            <span className="block text-[11px] font-bold uppercase tracking-wide text-muted">Trang quản lý</span>
          </Link>
          <ThemeToggle label="Chuyển giao diện sáng hoặc tối" />
        </div>
        <Nav newCount={newCount} />
        <div className="mt-auto hidden space-y-3 text-sm md:block">
          <a href="/" target="_blank" className="a-nav">Xem blog ↗</a>
          <a href="/tu-van" target="_blank" className="a-nav">Xem trang tư vấn ↗</a>
          <a href="/tuyen" target="_blank" className="a-nav">Xem Portfolio ↗</a>
          <p className="px-3.5 text-xs text-muted break-all">{user.email}</p>
          {!user.demo && (
            <form action={signOut}>
              <button className="a-btn a-btn-sm ml-3.5">Đăng xuất</button>
            </form>
          )}
        </div>
      </aside>
      <main className="flex-1 p-5 md:p-10">
        {user.demo && (
          <p className="mb-6 rounded-xl border border-amber-500/40 bg-amber-100/60 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
            Đang chạy chế độ demo (npm run dev:demo): không cần đăng nhập, dữ liệu lưu tạm trong thư mục .data/. Chạy npm run dev với .env.local để dùng Supabase thật.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
