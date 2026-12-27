import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import Hero from "@/components/site/Hero";
import { Community, Contact, Footer, Services, Testimonials } from "@/components/site/Sections";
import RecommendedPosts from "@/components/site/RecommendedPosts";
import { Arrow } from "@/components/Icons";
import { getPublicContentService, getPublicPostService } from "@/lib/container";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

// Trang chủ = trang tư vấn chứng khoán: tập trung một mục tiêu (vào nhóm Zalo / mở tài khoản SSI), không có menu ☰.
export default async function HomePage({ locale }: { locale: Locale }) {
  const [c, posts] = await Promise.all([getPublicContentService().getSiteContent(locale), getPublicPostService().recommended()]);
  const t = getDictionary(locale);
  return (
    <>
      <Header brand={c.profile.brand} socials={c.socials} locale={locale} t={t.header} />
      <Reveal />
      <main>
        <Hero
          profile={c.profile}
          socials={c.socials}
          t={t}
          actions={
            <>
              <a href={c.links.zaloGroup} target="_blank" rel="noreferrer" className="btn !px-6">
                {t.home.joinZalo}
              </a>
              <a href={c.links.openAccount} target="_blank" rel="noreferrer" className="btn btn-accent !px-6">
                {t.home.openAccount}
              </a>
            </>
          }
        />
        <Services services={c.services} t={t} locale={locale} />
        <RecommendedPosts posts={posts} t={t} locale={locale} />
        <Community tiers={c.tiers} t={t} locale={locale} />
        <Testimonials testimonials={c.testimonials} t={t} />
        <Contact contact={c.contact} t={t} />
      </main>
      <Footer
        profile={c.profile}
        socials={c.socials}
        t={t}
        exclude={["github"]}
        extra={
          <Link href={localizeHref("/tuyen", locale)} className="lnk inline-flex items-center gap-2 hover:text-accent">
            {t.home.aboutMe} <Arrow className="h-4 w-4 text-accent" />
          </Link>
        }
      />
    </>
  );
}
