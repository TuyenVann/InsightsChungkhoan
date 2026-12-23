import { notFound } from "next/navigation";
import ListPage from "@/components/blog/pages/ListPage";
import { getPublicPostService } from "@/lib/container";
import { blogMetadata } from "@/lib/i18n/blog-metadata";
import { slugify } from "@/modules/posts/post.types";

export const revalidate = 300;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ tag: string }> };

/** Tên hiển thị của tag ("Thép") từ slug ("thep"). */
async function tagLabel(slug: string) {
  return (await getPublicPostService().facets()).tags.find((t) => t.slug === slug)?.label;
}

export async function generateMetadata({ params }: Props) {
  const { tag } = await params;
  const label = await tagLabel(tag);
  return label ? blogMetadata("vi", "topic", `/chu-de/${tag}`, label) : {};
}

export default async function Topic({ params }: Props) {
  const { tag } = await params;
  if (slugify(tag) !== tag) notFound();
  const label = await tagLabel(tag);
  if (!label) notFound();
  return <ListPage locale="vi" title={label} query={{ tag }} />;
}
