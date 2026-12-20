import { redirect } from "next/navigation";
import { authConfigured, getAdmin } from "@/lib/container";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-center font-hand text-3xl text-ink">Tuyển</p>
        <h1 className="mt-1 text-center text-xl font-bold uppercase tracking-wide text-ink">Trang quản lý</h1>
        {authConfigured ? (
          <LoginForm />
        ) : (
          <p className="card mt-8 p-5 text-sm">
            Máy chủ chưa có cấu hình đăng nhập. Cần đặt NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            (xem README).
          </p>
        )}
      </div>
    </main>
  );
}
