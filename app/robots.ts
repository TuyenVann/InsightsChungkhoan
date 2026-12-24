import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/viet-bai", "/quan-ly-blog", "/dang-nhap", "/api/", "/tim"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
