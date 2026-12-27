import { NextResponse } from "next/server";
import { withPostIntake } from "@/lib/container";
import type { IntakeError } from "@/modules/posts/post-intake.service";

const STATUS: Record<IntakeError["reason"], number> = { invalid: 400, duplicate: 409, failed: 502 };
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

// Công cụ tự động gửi bài: multipart/form-data gồm trường "post" (JSON) và các file ảnh, kèm "Authorization: Bearer <khoá>".
// Bài luôn vào Bản nháp ở /quan-ly-blog; người đọc không thấy gì cho tới khi chủ blog bấm Đăng.
export async function POST(req: Request) {
  const key = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!key) return error("Thiếu khoá", 401);
  try {
    const result = await withPostIntake(key, async (intake) => {
      const form = await req.formData().catch(() => null);
      const post = parseJson(form?.get("post"));
      if (!form || post === undefined) return error("Dữ liệu không hợp lệ", 400);
      const files = new Map([...form].filter((f): f is [string, File] => f[1] instanceof File));
      const r = await intake.receive(post, files);
      return r.ok ? NextResponse.json(r.value, { status: 201 }) : error(r.error.message, STATUS[r.error.reason]);
    });
    return result ?? error("Khoá không đúng", 401);
  } catch (e) {
    console.error("api/nhan-bai:", (e as Error).message);
    return error("Chưa nhận được bài, thử lại sau", 503);
  }
}

function parseJson(v: unknown): unknown {
  try {
    return typeof v === "string" ? JSON.parse(v) : undefined;
  } catch {
    return undefined;
  }
}
