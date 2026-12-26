import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO } from "@/components/brand/logo-paths";
import { getPublicPostService } from "@/lib/container";
import { getBlogText } from "@/lib/i18n/blog-text";
import { categoryLabel } from "@/modules/posts/post.types";

// Ảnh chia sẻ (Zalo, Facebook) cho bài không có ảnh bìa: tiêu đề lớn trên nền trắng, logo, tác giả.
// Font Be Vietnam Pro (OFL) có đủ dấu tiếng Việt; đọc một lần khi nạp module.
export const OG_SIZE = { width: 1200, height: 630 };
const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/BeVietnamPro-Bold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/BeVietnamPro-SemiBold.ttf")),
]);
const c = LOGO.candle;

export async function postOgImage(slug: string) {
  const [bold, semi] = await fonts;
  const [post, { author }] = await Promise.all([getPublicPostService().get(slug), getBlogText("vi")]);
  const title = post?.title ?? "Insights Chứng Khoán";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fff", padding: "64px 80px", fontFamily: "BVP" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <svg viewBox={LOGO.viewBox} width={250} height={250 * (Number(LOGO.viewBox.split(" ")[3]) / Number(LOGO.viewBox.split(" ")[2]))}>
            <path d={LOGO.word} fill="#1d222a" />
            <line x1={c.cx} y1={c.top} x2={c.cx} y2={c.bottom} stroke="#29a587" strokeWidth={c.wick} strokeLinecap="round" />
            <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={c.rx} fill="#29a587" />
            <path d={LOGO.sub} fill="#8a8f96" />
          </svg>
          {post && (
            <div style={{ display: "flex", gap: 12 }}>
              {post.symbols.slice(0, 3).map((s) => (
                <div key={s} style={{ background: "#e6f4f0", color: "#29a587", borderRadius: 8, padding: "6px 16px", fontSize: 30, fontWeight: 700 }}>
                  {s}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {post && <div style={{ fontSize: 30, color: "#29a587", fontWeight: 600 }}>{categoryLabel(post.category)}</div>}
          <div style={{ fontSize: title.length > 70 ? 56 : 68, fontWeight: 700, color: "#1d222a", lineHeight: 1.15, letterSpacing: -1.5 }}>{title}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#6b6b6b", fontWeight: 600 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#29a587" }} />
          {`${author.name} · ${author.role}`}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "BVP", data: bold, weight: 700, style: "normal" },
        { name: "BVP", data: semi, weight: 600, style: "normal" },
      ],
    },
  );
}
