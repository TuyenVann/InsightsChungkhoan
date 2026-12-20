"use client";
import { useState } from "react";
import Dots from "./Dots";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; msg: string };

// Form đăng ký: gửi tới /api/signup, server lưu vào Supabase và email báo cho Tuyển.
export default function ContactForm() {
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
      if (!res.ok) throw new Error(json.error || "Gửi chưa được, bạn thử lại nhé.");
      form.reset();
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", msg: err instanceof Error && err.message !== "Failed to fetch" ? err.message : "Gửi chưa được, bạn kiểm tra mạng rồi thử lại nhé." });
    }
  }

  return (
    <div className="relative">
      <Dots cols={6} rows={7} className="absolute -bottom-10 -left-12 hidden md:block" />
      {state.kind === "sent" ? (
        <div className="card relative">
          <h3>Cảm ơn bạn đã đăng ký!</h3>
          <p className="mt-3">Tuyển đã nhận được thông tin và sẽ liên hệ lại với bạn sớm.</p>
          <button type="button" onClick={() => setState({ kind: "idle" })} className="btn mt-6">Gửi thêm</button>
        </div>
      ) : (
        <form onSubmit={submit} className="relative grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">Họ và tên <b>*</b></label>
            <input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="phone" className="label">Điện thoại / Zalo <b>*</b></label>
            <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" pattern="[0-9+().\s\-]{8,20}" className="field" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="interest" className="label">Bạn quan tâm <b>*</b></label>
            <select id="interest" name="interest" className="field" defaultValue="Thành viên">
              <option>Thành viên</option>
              <option>Khách hàng</option>
              <option>Khách hàng VIP</option>
              <option>Hợp tác lập trình</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="note" className="label">Lời nhắn</label>
            <textarea id="note" name="note" maxLength={1000} className="field" />
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <div className="flex flex-wrap items-center justify-end gap-6 sm:col-span-2">
            {state.kind === "error" ? (
              <span role="alert" className="text-[14px] font-semibold text-red-600">{state.msg}</span>
            ) : (
              <span className="text-[13px] text-muted">* Thông tin chỉ dùng để Tuyển liên hệ lại.</span>
            )}
            <button type="submit" disabled={state.kind === "sending"} className="btn disabled:opacity-60">
              {state.kind === "sending" ? "Đang gửi..." : "Gửi đăng ký"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
