import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import TypedRole from "@/components/TypedRole";
import SocialLinks from "@/components/SocialLinks";
import Dots from "@/components/Dots";
import { Ghost } from "@/components/site/Heading";
import { About, Footer, Journey, Projects, Skills } from "@/components/site/Sections";
import { Arrow } from "@/components/Icons";
import { getPublicContentService } from "@/lib/container";

export const metadata: Metadata = {
  title: "Về Tuyển · Portfolio | Insights Chứng Khoán",
  description: "Bùi Văn Tuyển: tư vấn chứng khoán tại SSI, 5 năm lập trình, thương hiệu thể thao ALC – Anh Lính Chì. Kỹ năng, dự án và hành trình.",
};

// Portfolio: đầu trang gọn (không lặp ảnh lớn của trang chủ), rồi Về mình · Kỹ năng · Dự án & ALC · Hành trình.
export default async function Portfolio() {
  const c = await getPublicContentService().getSiteContent();
  const { profile } = c;
  return (
    <>
      <Header brand={profile.brand} menu={c.menu} socials={c.socials} />
      <Reveal />
      <main>
        <section className="sec sec-grad-top !pb-20 !pt-40">
          <Ghost text="Portfolio" />
          <Dots cols={6} rows={5} className="absolute right-[8%] top-32 hidden md:block" />
          <div className="wrap">
            <p className="reveal kicker kicker-accent">Portfolio</p>
            <h1 className="reveal name mt-4">
              <span className="fill">{profile.firstName}</span> <span className="out">{profile.lastName}</span>
            </h1>
            <p className="reveal mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-[14px] font-bold uppercase text-ink">Mình là</span>
              <TypedRole roles={profile.roles} />
            </p>
            <p className="reveal mt-6 max-w-[620px] text-muted">{profile.intro}</p>
            <SocialLinks socials={c.socials} className="reveal mt-7" />
            <div className="reveal mt-10 flex flex-wrap items-center gap-4">
              <Link href="/tuyen/khoanh-khac" className="btn">
                Xem khoảnh khắc <Arrow className="h-4 w-4" />
              </Link>
              <Link href="/#lien-he" className="lnk pl-2">
                Liên hệ
              </Link>
            </div>
          </div>
        </section>
        <About
          about={c.about}
          cta={
            <a href={c.links.openAccount} target="_blank" rel="noreferrer" className="btn btn-accent">
              Mở tài khoản SSI cùng Tuyển <Arrow className="h-4 w-4" />
            </a>
          }
        />
        <Skills skills={c.skills} />
        <Projects workTabs={c.workTabs} works={c.works} alc={c.alc} />
        <Journey education={c.education} experience={c.experience} />
      </main>
      <Footer profile={profile} socials={c.socials} />
    </>
  );
}
