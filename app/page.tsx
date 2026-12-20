import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import Hero from "@/components/site/Hero";
import { Community, Contact, Footer, Services, Testimonials } from "@/components/site/Sections";
import { Arrow } from "@/components/Icons";
import { getPublicContentService } from "@/lib/container";

export const metadata: Metadata = {
  title: "Bùi Văn Tuyển · Tư vấn chứng khoán SSI | Insights Chứng Khoán",
  description: "Nhận định thị trường, chiến lược giao dịch và đồng hành mở tài khoản SSI cùng Bùi Văn Tuyển. Tham gia cộng đồng Insights Chứng Khoán.",
};

// Trang chủ = trang tư vấn chứng khoán: tập trung một mục tiêu (vào nhóm Zalo / mở tài khoản SSI), không có menu ☰.
export default async function Home() {
  const c = await getPublicContentService().getSiteContent();
  return (
    <>
      <Header brand={c.profile.brand} socials={c.socials} />
      <Reveal />
      <main>
        <Hero
          profile={c.profile}
          socials={c.socials}
          actions={
            <>
              <a href={c.links.zaloGroup} target="_blank" rel="noreferrer" className="btn !px-6">
                Tham gia nhóm Zalo
              </a>
              <a href={c.links.openAccount} target="_blank" rel="noreferrer" className="btn btn-accent !px-6">
                Mở tài khoản SSI
              </a>
            </>
          }
        />
        <Services services={c.services} />
        <Community tiers={c.tiers} />
        <Testimonials testimonials={c.testimonials} />
        <Contact contact={c.contact} />
      </main>
      <Footer
        profile={c.profile}
        socials={c.socials}
        exclude={["github"]}
        extra={
          <Link href="/tuyen" className="lnk inline-flex items-center gap-2 hover:text-accent">
            Về Tuyển <Arrow className="h-4 w-4 text-accent" />
          </Link>
        }
      />
    </>
  );
}
