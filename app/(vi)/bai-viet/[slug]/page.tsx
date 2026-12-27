import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/blog/pages/ArticlePage";
import { getPublicPostService } from "@/lib/container";
import { blogMetadata } from "@/lib/i18n/blog-metadata";
import { getAuthorName } from "@/lib/i18n/blog-text";

// Bài mới nhất dựng sẵn lúc build, bài khác dựng lần đầu có người mở rồi lưu cache (ISR).
export const revalidate = 300;
export const generateStaticParams = async () => (await getPublicPostService().list({ limit: 50 })).map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicPostService().get(slug);
  if (!post) return {};
  const base = blogMetadata("vi", "home", `/bai-viet/${post.slug}`);
  const description = post.subtitle || base.description;
  return {
    ...base,
    title: { absolute: `${post.title} · Insights Chứng Khoán` },
    description,
    openGraph: {
      ...base.openGraph,
      type: "article",
      url: `/bai-viet/${post.slug}`,
      title: post.title,
      description: description ?? undefined,
      publishedTime: post.published_at ?? undefined,
      authors: [await getAuthorName()],
      tags: [...post.symbols, ...post.tags],
      images: [post.cover_url ? { url: post.cover_url } : { url: `/bai-viet/${post.slug}/anh-chia-se`, width: 1200, height: 630, type: "image/png", alt: "Insights Chứng Khoán" }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: description ?? undefined },
  };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = await getPublicPostService().get(slug);
  if (!post) notFound();
  return <ArticlePage locale="vi" post={post} />;
}
