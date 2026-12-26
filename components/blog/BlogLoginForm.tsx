"use client";
import { useActionState } from "react";
import { signIn } from "@/lib/actions/admin";
import { forgetAdmin } from "./useIsAdmin";

export default function BlogLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, null);
  const field = "w-full rounded-md border border-[var(--b-line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--b-ink)]";
  return (
    <form action={action} onSubmit={forgetAdmin} className="mt-8 grid gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="grid gap-1.5 text-sm">
        <span className="b-mute">Email</span>
        <input name="email" type="email" required autoComplete="username" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="b-mute">Mật khẩu</span>
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
      <button className="b-btn solid mt-2 justify-center" disabled={pending}>
        {pending ? "Đang vào…" : "Đăng nhập"}
      </button>
    </form>
  );
}
