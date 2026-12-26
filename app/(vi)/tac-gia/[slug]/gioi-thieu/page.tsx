import { notFound } from "next/navigation";
import AuthorPage from "@/components/blog/pages/AuthorPage";
import { getPublicAuthorService } from "@/lib/container";
import { blogMetadata } from "@/lib/i18n/blog-metadata";
import { getAuthorName } from "@/lib/i18n/blog-text";
import { AUTHOR_SLUGS } from "@/modules/authors/author.types";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => AUTHOR_SLUGS.map((slug) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return blogMetadata("vi", "authorAbout", `/tac-gia/${(await params).slug}/gioi-thieu`, "", await getAuthorName());
}

export default async function AuthorAbout({ params }: Props) {
  const author = await getPublicAuthorService().get((await params).slug);
  if (!author) notFound();
  return <AuthorPage author={author} tab="about" />;
}
