import { NextResponse, type NextRequest } from "next/server";
import { getPublicPostService } from "@/lib/container";

// Đếm lượt xem bài (trình duyệt gửi một lần mỗi phiên). Hàm trong DB chỉ tăng views của bài đã đăng.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { slug?: unknown } | null;
  if (typeof body?.slug === "string" && body.slug.length <= 120) await getPublicPostService().addView(body.slug);
  return new NextResponse(null, { status: 204 });
}
