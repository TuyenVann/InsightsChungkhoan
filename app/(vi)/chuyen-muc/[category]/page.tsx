import { notFound } from "next/navigation";
import FeedPage from "@/components/blog/pages/FeedPage";
import { blogMetadata } from "@/lib/i18n/blog-metadata";
import { getAuthorName } from "@/lib/i18n/blog-text";
import { POST_CATEGORIES, categoryLabel, isCategory } from "@/modules/posts/post.types";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => POST_CATEGORIES.map((c) => ({ category: c.value }));

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  return isCategory(category) ? blogMetadata("vi", "category", `/chuyen-muc/${category}`, categoryLabel(category, "vi"), await getAuthorName()) : {};
}

export default async function Category({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  return <FeedPage locale="vi" tab={category} />;
}
