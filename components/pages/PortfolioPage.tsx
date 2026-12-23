import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import TypedRole from "@/components/TypedRole";
import SocialLinks from "@/components/SocialLinks";
import Dots from "@/components/Dots";
import { Ghost, assetUrl } from "@/components/site/Heading";
import { About, Footer, Journey, Projects, Skills } from "@/components/site/Sections";
import { Arrow } from "@/components/Icons";
import { getPublicContentService } from "@/lib/container";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

// Portfolio: đầu trang gọn (không lặp ảnh lớn của trang chủ), rồi Về mình · Kỹ năng · Dự án & ALC · Hành trình.
export default async function PortfolioPage({ locale }: { locale: Locale }) {
  const c = await getPublicContentService().getSiteContent(locale);
  const t = getDictionary(locale);
  const href = (p: string) => localizeHref(p, locale);
  const { profile } = c;
  return (
    <>
      <Header brand={profile.brand} menu={c.menu.map((m) => ({ ...m, href: href(m.href) }))} socials={c.portfolioSocials} locale={locale} t={t.header} />
      <Reveal />
      <main>
        <section className="sec sec-grad-top !pb-16 !pt-32">
          <Ghost text="Portfolio" />
          <div className="wrap grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="reveal kicker kicker-accent">{t.portfolio.kicker}</p>
              <h1 className="reveal name mt-4">
                <span className="fill">{profile.firstName}</span> <span className="out">{profile.lastName}</span>
              </h1>
              <p className="reveal mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-[14px] font-bold uppercase text-ink">{t.hero.roleLead}</span>
                <TypedRole roles={profile.roles} />
              </p>
              <p className="reveal mt-6 max-w-[560px] text-muted">{profile.intro}</p>
              <SocialLinks socials={c.portfolioSocials} later={t.socials.later} className="reveal mt-7" />
              <div className="reveal mt-10 flex flex-wrap items-center gap-4">
                <Link href={href("/tuyen/khoanh-khac")} className="btn">
                  {t.portfolio.seeMoments} <Arrow className="h-4 w-4" />
                </Link>
                <Link href={href("/tu-van#lien-he")} className="lnk pl-2">
                  {t.portfolio.contact}
                </Link>
              </div>
            </div>

            {/* Ảnh toàn thân tách nền đứng trước vòng tròn xanh, như ảnh chân dung ở trang chủ. */}
            <div className="reveal relative mx-auto h-[500px] w-full max-w-[420px] sm:h-[600px]">
              <Dots cols={5} rows={6} className="absolute right-0 top-[4%]" />
              <Dots cols={4} rows={5} className="absolute bottom-[10%] left-0" />
              <div className="absolute left-1/2 top-[14%] aspect-square w-[82%] -translate-x-1/2 rounded-full bg-accent" />
              <Image
                src={assetUrl(profile.portfolioPhoto)}
                alt={`${profile.firstName} ${profile.lastName}`}
                width={818}
                height={2276}
                sizes="(max-width: 640px) 180px, 216px"
                priority
                className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
              />
              <div className="absolute bottom-[16%] right-[-2%] flex items-center gap-3 rounded-full border-2 border-line bg-bg2 px-6 py-2.5 shadow-[4px_4px_0_var(--shadow)] sm:right-[-6%]">
                <span className="hand text-[24px] font-bold leading-none text-accent">ALC</span>
                <span className="text-[11px] font-bold uppercase leading-tight text-ink">
                  Anh
                  <br />
                  Lính Chì
                </span>
              </div>
            </div>
          </div>
        </section>
        <About
          about={c.about}
          t={t}
          cta={
            <a href={c.links.openAccount} target="_blank" rel="noreferrer" className="btn btn-accent">
              {t.portfolio.openAccount} <Arrow className="h-4 w-4" />
            </a>
          }
        />
        <Skills skills={c.skills} t={t} />
        <Projects workTabs={c.workTabs} works={c.works} alc={c.alc} t={t} />
        <Journey education={c.education} experience={c.experience} t={t} />
      </main>
      <Footer profile={profile} socials={c.portfolioSocials} t={t} />
    </>
  );
}
