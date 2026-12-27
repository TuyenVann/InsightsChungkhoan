import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/container";

// Trang blog dựng tĩnh; nút chỉ admin thấy (Viết bài, Sửa bài) hỏi route này. Đọc cookie nên luôn chạy động, không cache.
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = !!(await getAdmin().catch(() => null));
  return NextResponse.json({ admin }, { headers: { "cache-control": "private, no-store" } });
}
