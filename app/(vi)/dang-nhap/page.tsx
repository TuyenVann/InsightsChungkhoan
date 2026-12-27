import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/brand/Logo";
import { BlogShell } from "@/components/blog/BlogFrame";
import BlogLoginForm from "@/components/blog/BlogLoginForm";
import { authConfigured, getAdmin } from "@/lib/container";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đăng nhập · Insights Chứng Khoán", robots: { index: false, follow: false } };

const safe = (s?: string) => (s && s.startsWith("/") && !s.startsWith("//") ? s : "/");

/** Một cửa đăng nhập cho cả blog. Hiện chỉ có tài khoản của Tuyển (admin); sau này người đọc cũng đăng nhập ở đây. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safe((await searchParams).next);
  if (await getAdmin()) redirect(next);
  return (
    <BlogShell>
      <main className="mx-auto grid min-h-screen max-w-sm content-center px-6 py-16">
        <Link href="/" className="b-logo mx-auto" aria-label="Về blog">
          <Logo variant="full" className="h-14 w-auto" />
        </Link>
        <h1 className="mt-10 text-center text-[28px] font-bold tracking-tight">Chào mừng quay lại.</h1>
        {authConfigured ? (
          <BlogLoginForm next={next} />
        ) : (
          <p className="b-disc mt-8">Máy chủ chưa có cấu hình đăng nhập (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).</p>
        )}
        <Link href="/" className="b-mute mt-8 text-center text-sm hover:underline">
          ← Về trang chủ
        </Link>
      </main>
    </BlogShell>
  );
}
