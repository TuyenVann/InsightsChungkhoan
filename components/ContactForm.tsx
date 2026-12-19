"use client";
import { useState } from "react";
import Dots from "./Dots";

// Form đăng ký. Bước 3 sẽ nối vào cơ sở dữ liệu và báo cho Tuyển. Hiện chưa gửi đi đâu.
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  return (
    <div className="relative">
      <Dots cols={6} rows={7} className="absolute -bottom-10 -left-12 hidden md:block" />
      {sent ? (
        <div className="card relative">
          <h3>Đây là bản xem trước</h3>
          <p className="mt-3">Form sẽ lưu thông tin và báo cho Tuyển sau khi làm xong phần quản lý. Hiện chưa có gì được gửi đi.</p>
          <button type="button" onClick={() => setSent(false)} className="btn mt-6">Quay lại form</button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="relative grid gap-6 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="name" className="label">Họ và tên <b>*</b></label>
            <input id="name" name="name" required className="field" />
          </div>
          <div>
            <label htmlFor="phone" className="label">Điện thoại / Zalo <b>*</b></label>
            <input id="phone" name="phone" required inputMode="tel" className="field" />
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
            <textarea id="note" name="note" className="field" />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-6 sm:col-span-2">
            <span className="text-[13px] text-muted">* Thông tin chỉ dùng để Tuyển liên hệ lại.</span>
            <button type="submit" className="btn">Gửi đăng ký</button>
          </div>
        </form>
      )}
    </div>
  );
}
