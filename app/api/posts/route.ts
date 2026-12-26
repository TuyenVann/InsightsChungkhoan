import { NextResponse, type NextRequest } from "next/server";
import { getPublicPostService } from "@/lib/container";
import { parseFeedParams } from "@/modules/posts/post.query";

// Trang kế tiếp của danh sách bài khi người đọc cuộn xuống. Chỉ có bài đã đăng nên CDN giữ được 1 phút, đỡ gọi database.
export async function GET(req: NextRequest) {
  const parsed = parseFeedParams(req.nextUrl.searchParams);
  if (!parsed) return NextResponse.json({ error: "Tham số không hợp lệ" }, { status: 400 });
  try {
    const page = await getPublicPostService().page(parsed.query, parsed.offset);
    return NextResponse.json(page, { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=60" } });
  } catch (e) {
    console.error("api/posts:", (e as Error).message);
    return NextResponse.json({ error: "Chưa tải được bài" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
