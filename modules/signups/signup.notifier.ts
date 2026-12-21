import "server-only";
import { Resend } from "resend";
import type { NewSignup } from "./signup.types";

/** Báo cho Tuyển khi có khách mới. Đổi kênh (email, Telegram...) chỉ cần thêm một class. */
export interface SignupNotifier {
  notify(signup: NewSignup): Promise<void>;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export class ResendNotifier implements SignupNotifier {
  private readonly client: Resend;

  constructor(
    apiKey: string,
    private readonly to: string,
    private readonly from = "Portfolio <onboarding@resend.dev>",
  ) {
    this.client = new Resend(apiKey);
  }

  async notify(s: NewSignup): Promise<void> {
    const time = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
    const { error } = await this.client.emails.send({
      from: this.from,
      to: this.to,
      // Bấm "Trả lời" trong Gmail là gửi thẳng cho khách (khi khách có để email).
      ...(s.email ? { replyTo: s.email } : {}),
      subject: `Đăng ký mới: ${s.name} · ${s.phone || s.email} · ${s.interest}`,
      html: `<h2>Có người đăng ký trên Insights Chứng Khoán</h2>
<p><b>Họ tên:</b> ${esc(s.name)}<br>
${s.phone ? `<b>Điện thoại / Zalo:</b> ${esc(s.phone)}<br>` : ""}
${s.email ? `<b>Email:</b> ${esc(s.email)}<br>` : ""}
<b>Quan tâm:</b> ${esc(s.interest)}<br>
<b>Lời nhắn:</b> ${esc(s.note || "(trống)")}<br>
<b>Thời gian:</b> ${time}</p>`,
    });
    if (error) throw new Error(error.message);
  }
}

export class NoopNotifier implements SignupNotifier {
  async notify(): Promise<void> {}
}
