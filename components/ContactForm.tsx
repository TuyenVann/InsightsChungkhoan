"use client";
import { useState } from "react";
import Dots from "./Dots";
import type { FormText } from "@/lib/i18n/dictionary";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; msg: string };

// Form đăng ký: gửi tới /api/signup, server lưu vào Supabase và email báo cho Tuyển.
export default function ContactForm({ t }: { t: FormText }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((t.showServerError && json.error) || t.error);
      form.reset();
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", msg: err instanceof TypeError ? t.offline : err instanceof Error ? err.message : t.error });
    }
  }

  return (
    <div className="relative">
      <Dots cols={6} rows={7} className="absolute -bottom-10 -left-12 hidden md:block" />
      {state.kind === "sent" ? (
        <div className="card relative">
          <h3>{t.thanks}</h3>
          <p className="mt-3">{t.thanksText}</p>
          <button type="button" onClick={() => setState({ kind: "idle" })} className="btn mt-6">{t.again}</button>
        </div>
      ) : (
        <form onSubmit={submit} className="relative grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">{t.name} <b>*</b></label>
            <input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="phone" className="label">{t.phone} <b>*</b></label>
            <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" pattern="[0-9+().\s\-]{8,20}" className="field" />
          </div>
          <div>
            <label htmlFor="email" className="label">
              {t.email} <span className="font-normal normal-case text-muted">({t.emailHint})</span>
            </label>
            <input id="email" name="email" type="email" maxLength={200} autoComplete="email" className="field" />
          </div>
          <div>
            <label htmlFor="interest" className="label">{t.interest} <b>*</b></label>
            <select id="interest" name="interest" className="field" defaultValue="Thành viên">
              {/* Giá trị gửi đi giữ tiếng Việt (khớp ràng buộc DB), chữ hiển thị theo ngôn ngữ trang. */}
              {Object.entries(t.interests).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="note" className="label">{t.note}</label>
            <textarea id="note" name="note" maxLength={1000} className="field" />
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <div className="flex flex-wrap items-center justify-end gap-6 sm:col-span-2">
            {state.kind === "error" ? (
              <span role="alert" className="text-[14px] font-semibold text-red-600">{state.msg}</span>
            ) : (
              <span className="text-[13px] text-muted">{t.privacy}</span>
            )}
            <button type="submit" disabled={state.kind === "sending"} className="btn disabled:opacity-60">
              {state.kind === "sending" ? t.sending : t.submit}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
