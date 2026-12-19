"use client";
import { useState } from "react";

// Form đăng ký. Bước 3 sẽ nối form này vào cơ sở dữ liệu và gửi thông báo cho Tuyển.
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const field = "h-12 w-full rounded-xl border border-line bg-card px-4 text-base text-ink placeholder:text-muted";
  if (sent)
    return (
      <div className="rounded-2xl border border-line bg-card p-6">
        <p className="font-display text-xl font-bold">Đây là bản xem trước.</p>
        <p className="mt-2 text-muted">Form sẽ lưu thông tin và báo cho Tuyển sau khi làm xong phần quản lý. Hiện chưa có gì được gửi đi.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-4 h-11 rounded-full border border-line px-5 font-medium">
          Quay lại form
        </button>
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="grid gap-3 rounded-2xl border border-line bg-card p-6"
    >
      <input id="name" name="name" required placeholder="Họ và tên" className={field} />
      <input id="phone" name="phone" required inputMode="tel" placeholder="Số điện thoại hoặc Zalo" className={field} />
      <select id="interest" name="interest" className={field} defaultValue="Thành viên">
        <option>Thành viên</option>
        <option>Khách hàng</option>
        <option>Khách hàng VIP</option>
      </select>
      <textarea id="note" name="note" rows={3} placeholder="Bạn muốn hỏi gì?" className={`${field} h-auto py-3`} />
      <button type="submit" className="h-12 rounded-full bg-accent font-medium text-white hover:opacity-90">
        Gửi đăng ký
      </button>
    </form>
  );
}
