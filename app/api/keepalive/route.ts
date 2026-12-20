import { getPublicContentService } from "@/lib/container";

// Supabase gói Free tạm dừng project nếu 1 tuần không có truy cập. Vercel Cron gọi route này mỗi ngày (vercel.json)
// để đọc nhẹ bảng site_content (≤ 13 dòng), giữ project luôn chạy.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Có đặt CRON_SECRET trên Vercel thì chỉ Vercel Cron (gửi kèm header này) gọi được.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const rows = await getPublicContentService().savedRows();
  return Response.json({ ok: true, sections: rows.size, at: new Date().toISOString() });
}
