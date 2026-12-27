import { notFound, redirect } from "next/navigation";
import ListPage from "@/components/blog/pages/ListPage";
import { fill, getBlogDictionary } from "@/lib/i18n/blog-dictionary";
import { blogMetadata } from "@/lib/i18n/blog-metadata";
import { localizeHref } from "@/lib/i18n/locale";
import { normalizeSymbol } from "@/modules/posts/post.types";

export const revalidate = 300;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ symbol: string }> };

export async function generateMetadata({ params }: Props) {
  const symbol = normalizeSymbol(decodeURIComponent((await params).symbol));
  return blogMetadata("vi", "symbol", `/ma/${symbol}`, symbol);
}

export default async function Symbol({ params }: Props) {
  const raw = decodeURIComponent((await params).symbol);
  const symbol = normalizeSymbol(raw);
  if (symbol.length < 2) notFound();
  if (symbol !== raw) redirect(localizeHref(`/ma/${symbol}`, "vi")); // /ma/hpg → /ma/HPG
  return <ListPage locale="vi" title={fill(getBlogDictionary("vi").list.symbolTitle, symbol)} query={{ symbol }} />;
}
