import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ManageFrame from "@/components/blog/manage/ManageFrame";
import ProfileForm from "@/components/blog/manage/ProfileForm";
import { requireAdmin } from "@/lib/container";
import { AUTHOR_SLUGS } from "@/modules/authors/author.types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sửa hồ sơ · Insights Chứng Khoán", robots: { index: false, follow: false } };

export default async function Profile() {
  const { authors } = await requireAdmin();
  const author = await authors.get(AUTHOR_SLUGS[0]);
  if (!author) notFound();
  return (
    <ManageFrame title="Sửa hồ sơ">
      <ProfileForm initial={author} />
    </ManageFrame>
  );
}
