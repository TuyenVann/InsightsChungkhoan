import { getPublicPostService } from "@/lib/container";
import { absoluteUrl } from "@/lib/site-url";
import { categoryLabel } from "@/modules/posts/post.types";

// RSS 20 bài mới nhất (cho app đọc tin, Zalo OA, công cụ tự đăng sau này).
export const revalidate = 300;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = await getPublicPostService().list({ limit: 20 });
  const items = posts
    .map((p) => {
      const url = absoluteUrl(`/bai-viet/${p.slug}`);
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.published_at!).toUTCString()}</pubDate><category>${esc(categoryLabel(p.category))}</category>${p.subtitle ? `<description>${esc(p.subtitle)}</description>` : ""}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Insights Chứng Khoán</title><link>${absoluteUrl("/")}</link><atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml"/><description>Phân tích cổ phiếu, nhận định thị trường và kiến thức đầu tư của Bùi Văn Tuyển.</description><language>vi</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
