"use client";
import { useActionState } from "react";
import { signIn } from "@/lib/actions/admin";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="card mt-8 grid gap-4 p-6">
      <label className="grid gap-1.5">
        <span className="label">Email</span>
        <input name="email" type="email" required autoComplete="username" className="field" />
      </label>
      <label className="grid gap-1.5">
        <span className="label">Mật khẩu</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {state && !state.ok && <div role="alert" className="text-sm text-red-600 dark:text-red-400">{state.message}</div>}
      <button className="btn btn-accent mt-2" disabled={pending}>
        {pending ? "Đang vào…" : "Đăng nhập"}
      </button>
    </form>
  );
}
