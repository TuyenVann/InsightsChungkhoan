import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const Signup = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+().\s-]{8,20}$/, "Số điện thoại chưa đúng"),
  interest: z.enum(["Thành viên", "Khách hàng", "Khách hàng VIP", "Hợp tác lập trình"]),
  note: z.string().trim().max(1000).optional().default(""),
  website: z.string().optional(), // bẫy spam: người thật không điền ô này
});

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const parsed = Signup.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const { website, ...data } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // bot, bỏ qua

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, NOTIFY_EMAIL, RESEND_FROM } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("signup: thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY");
    return NextResponse.json({ error: "Hệ thống chưa sẵn sàng, bạn nhắn Zalo giúp mình nhé." }, { status: 503 });
  }

  // 1. Lưu vào database trước để không mất khách nếu email lỗi.
  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { error } = await db.from("signups").insert(data);
  if (error) {
    console.error("signup: lỗi lưu database", error.message);
    return NextResponse.json({ error: "Chưa lưu được, bạn thử lại sau ít phút nhé." }, { status: 500 });
  }

  // 2. Gửi email báo cho Tuyển. Lỗi email không làm hỏng lượt đăng ký.
  if (RESEND_API_KEY && NOTIFY_EMAIL) {
    try {
      const resend = new Resend(RESEND_API_KEY);
      const time = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
      await resend.emails.send({
        from: RESEND_FROM || "Portfolio <onboarding@resend.dev>",
        to: NOTIFY_EMAIL,
        subject: `Đăng ký mới: ${data.name} · ${data.interest}`,
        html: `<h2>Có người đăng ký trên portfolio</h2>
<p><b>Họ tên:</b> ${esc(data.name)}<br>
<b>Điện thoại / Zalo:</b> ${esc(data.phone)}<br>
<b>Quan tâm:</b> ${esc(data.interest)}<br>
<b>Lời nhắn:</b> ${esc(data.note || "(trống)")}<br>
<b>Thời gian:</b> ${time}</p>`,
      });
    } catch (e) {
      console.error("signup: lỗi gửi email", e);
    }
  } else {
    console.warn("signup: chưa cấu hình RESEND_API_KEY / NOTIFY_EMAIL, bỏ qua email");
  }

  return NextResponse.json({ ok: true });
}
