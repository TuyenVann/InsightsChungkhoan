import type { Metadata } from "next";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { Ghost, Title } from "@/components/site/Heading";
import { Footer } from "@/components/site/Sections";
import MomentsGallery from "@/components/site/MomentsGallery";
import { getPublicContentService, getPublicMomentService } from "@/lib/container";

export const metadata: Metadata = {
  title: "Khoảnh khắc · Bùi Văn Tuyển | Insights Chứng Khoán",
  description: "Những khoảnh khắc của Tuyển: chứng khoán, thể thao cùng ALC – Anh Lính Chì và cuộc sống.",
};

// Trang tĩnh; Admin thêm/sửa/xoá ảnh thì làm mới bằng revalidatePath.
export default async function Moments() {
  const [c, moments] = await Promise.all([getPublicContentService().getSiteContent(), getPublicMomentService().list()]);
  return (
    <>
      <Header brand={c.profile.brand} menu={c.menu} socials={c.portfolioSocials} />
      <Reveal />
      <main>
        <section className="sec sec-grad-top min-h-screen !pt-40">
          <Ghost text="Moments" />
          <div className="wrap !max-w-[1480px]">
            <Title title="Khoảnh khắc" small="Chứng khoán," hand="thể thao &amp; cuộc sống" />
            <MomentsGallery moments={moments} />
          </div>
        </section>
      </main>
      <Footer profile={c.profile} socials={c.portfolioSocials} />
    </>
  );
}
