import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { Ghost, Title } from "@/components/site/Heading";
import { Footer } from "@/components/site/Sections";
import MomentsGallery from "@/components/site/MomentsGallery";
import { getPublicContentService, getPublicMomentService } from "@/lib/container";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { localizeMoment } from "@/modules/moments/moment.types";

export default async function MomentsPage({ locale }: { locale: Locale }) {
  const [c, moments] = await Promise.all([getPublicContentService().getSiteContent(locale), getPublicMomentService().list()]);
  const t = getDictionary(locale);
  const s = t.sections.moments;
  return (
    <>
      <Header
        brand={c.profile.brand}
        menu={c.menu.map((m) => ({ ...m, href: localizeHref(m.href, locale) }))}
        socials={c.portfolioSocials}
        locale={locale}
        t={t.header}
      />
      <Reveal />
      <main>
        <section className="sec sec-grad-top min-h-screen !pt-40">
          <Ghost text={s.ghost} />
          <div className="wrap !max-w-[1480px]">
            <Title title={s.title} small={s.small} hand={s.hand} />
            {/* Chỉ gửi xuống trình duyệt chữ của đúng ngôn ngữ đang xem. */}
            <MomentsGallery moments={moments.map((m) => localizeMoment(m, locale))} t={t.gallery} />
          </div>
        </section>
      </main>
      <Footer profile={c.profile} socials={c.portfolioSocials} t={t} />
    </>
  );
}
