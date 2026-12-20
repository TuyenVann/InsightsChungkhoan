// Các phần nội dung dùng lại giữa trang chủ (tư vấn) và trang Portfolio. Server component, không gửi JS xuống trình duyệt.
import Dots from "@/components/Dots";
import Works from "@/components/Works";
import Accordion from "@/components/Accordion";
import ContactForm from "@/components/ContactForm";
import SocialLinks from "@/components/SocialLinks";
import { Arrow, Check, Glyph } from "@/components/Icons";
import type { SiteContent } from "@/modules/content/content.types";
import { Ghost, Title, external } from "./Heading";

type C = SiteContent;

export function About({ about, cta }: Pick<C, "about"> & { cta?: React.ReactNode }) {
  return (
    <section id="ve-minh" className="sec sec-grad-bottom">
      <Ghost text="Về mình" />
      <div className="wrap">
        <Title title="Về mình" small="Câu" hand="chuyện của mình" />
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="reveal card">
            {about.paragraphs.map((p) => (
              <p key={p} className="mb-4 !text-[16px] last:mb-0">
                {p}
              </p>
            ))}
            <Dots cols={4} rows={3} className="absolute bottom-4 right-4 opacity-70" />
          </div>
          <div className="reveal grid content-center gap-6">
            <ul className="grid gap-6">
              {about.facts.map((f) => (
                <li key={f.label} className="flex items-center gap-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-ink text-accent">
                    <Check className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="hand block text-[22px] font-bold text-ink">{f.label}</span>
                    <span className="text-[15px] text-muted">{f.value}</span>
                  </span>
                </li>
              ))}
            </ul>
            {cta && <div className="mt-2">{cta}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services({ services }: Pick<C, "services">) {
  return (
    <section id="dich-vu" className="sec sec-grad-bottom">
      <Ghost text="Dịch vụ" />
      <div className="wrap">
        <Title title="Mình làm gì" small="Các" hand="dịch vụ" />
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div key={s.title} className="reveal card flex flex-col !pb-24">
              <p className="kicker">{s.kicker}</p>
              <h3 className="mt-8">{s.title}</h3>
              <p className="mt-4">{s.text}</p>
              <a href={s.link} {...external(s.link)} className="lnk absolute bottom-8 left-[34px] inline-flex items-center gap-2 !normal-case !text-[14px]">
                {s.linkLabel} <Arrow className="h-4 w-4 text-accent" />
              </a>
              <Dots cols={4} rows={4} className="absolute bottom-4 right-4 opacity-80" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Skills({ skills }: Pick<C, "skills">) {
  return (
    <section id="ky-nang" className="sec sec-grad-top">
      <Ghost text="Kỹ năng" />
      <div className="wrap">
        <Title title="Kỹ năng" small="Thế" hand="mạnh của mình" />
        <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => (
            <div key={s.group} className="reveal">
              <div className="flex items-baseline justify-between">
                <h3 className="text-[19px] font-bold text-ink">{s.group}</h3>
                <span className="text-[13px] font-bold text-accent">{s.items.length}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.items.map((it) => (
                  <span key={it} className="rounded-full border-2 border-ink/80 bg-bg2 px-3.5 py-1 text-[14px] text-ink">
                    {it}
                  </span>
                ))}
              </div>
              <div className="relative mt-6 h-[2px] bg-ink/20">
                <span className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-ink bg-accent" />
                <span className="absolute inset-y-0 left-0 right-2 bg-ink" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Projects({ workTabs, works, alc }: Pick<C, "workTabs" | "works" | "alc">) {
  return (
    <section id="du-an" className="sec sec-grad-bottom">
      <Ghost text="Dự án" />
      <div className="wrap">
        <Title title="Dự án & ALC" small="Những" hand="gì mình làm" />
        <Works tabs={workTabs} works={works} />
        <figure className="reveal relative mt-16 overflow-hidden rounded-2xl border-2 border-line bg-accent px-8 py-12 text-center text-white shadow-[6px_6px_0_var(--shadow)] sm:px-16">
          <p className="text-[12px] font-bold uppercase tracking-wide">ALC – Anh Lính Chì · {alc.tagline}</p>
          <blockquote className="hand mx-auto mt-4 max-w-3xl text-[30px] font-bold leading-snug sm:text-[38px]">“{alc.quote}”</blockquote>
          <figcaption className="mt-5 text-[13px] font-bold uppercase tracking-wide">Tuyển</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Journey({ education, experience }: Pick<C, "education" | "experience">) {
  return (
    <section id="hanh-trinh" className="sec sec-grad-top">
      <Ghost text="Hành trình" />
      <div className="wrap">
        <Title title="Hành trình" small="Câu" hand="chuyện nghề" />
        <div className="reveal grid gap-14 md:grid-cols-2">
          <Accordion title="Học vấn" items={education} />
          <Accordion title="Kinh nghiệm" items={experience} />
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ testimonials }: Pick<C, "testimonials">) {
  if (testimonials.length === 0) return null;
  return (
    <section id="cam-nhan" className="sec sec-grad-bottom">
      <Ghost text="Cảm nhận" />
      <div className="wrap">
        <Title title="Cảm nhận" small="Khách" hand="hàng nói gì" />
        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="reveal card">
              <blockquote className="text-[15px] text-muted">{t.text}</blockquote>
              <figcaption className="mt-6">
                <b className="block text-ink">{t.name}</b>
                <span className="text-[13px] text-muted">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Community({ tiers }: Pick<C, "tiers">) {
  return (
    <section id="cong-dong" className="sec sec-grad-top">
      <Ghost text="Cộng đồng" />
      <div className="wrap">
        <Title title="Tham gia cộng đồng" small="Bảng" hand="quyền lợi" />
        <div className="grid gap-8 md:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className={`reveal card flex flex-col ${t.popular ? "border-2 border-line !overflow-visible" : ""}`}>
              {t.popular && (
                <span className="absolute right-6 top-0 -translate-y-1/2 rounded-full border-2 border-line bg-accent px-3 py-0.5 text-[11px] font-bold uppercase text-white">
                  Phổ biến
                </span>
              )}
              <p className="kicker">{t.kicker}</p>
              <p className="mt-6 flex items-baseline gap-3">
                <span className="text-[38px] font-bold leading-none text-ink">{t.price}</span>
                <span className="text-[15px] font-bold text-ink">{t.name}</span>
              </p>
              <p className="mt-5">{t.text}</p>
              <ul className="mb-8 mt-6 flex-1 space-y-2.5">
                {t.items.map((it) => (
                  <li key={it.label} className={`flex gap-3 text-[15px] ${it.on ? "text-ink" : "text-muted line-through opacity-60"}`}>
                    <Check className={`mt-1 h-4 w-4 shrink-0 ${it.on ? "text-accent" : "opacity-0"}`} />
                    {it.label}
                  </li>
                ))}
              </ul>
              <a href={t.href} {...external(t.href)} className="btn btn-accent w-full">
                {t.cta} <Arrow className="h-4 w-4" />
              </a>
              <Dots cols={3} rows={4} className="absolute bottom-24 right-3 opacity-60" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({ contact }: Pick<C, "contact">) {
  return (
    <section id="lien-he" className="sec sec-grad-bottom">
      <Ghost text="Liên hệ" />
      <div className="wrap">
        <Title title="Liên hệ" small="Cùng" hand="trao đổi nhé" />
        <div className="grid gap-16 lg:grid-cols-[0.8fr_1.4fr]">
          <div className="reveal relative pl-10">
            <span className="absolute bottom-3 left-[13px] top-3 w-[2px] bg-ink" aria-hidden="true" />
            <span className="absolute left-0 top-0 h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" aria-hidden="true" />
            <span className="absolute bottom-0 left-0 h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" aria-hidden="true" />
            <ul className="space-y-8 py-12">
              {contact.map((c) => (
                <li key={c.label} className="flex items-center gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-ink bg-bg2 text-ink">
                    <Glyph name={c.icon} />
                  </span>
                  <span className="h-[2px] w-6 bg-ink" aria-hidden="true" />
                  <span>
                    <span className="hand block text-[24px] font-bold text-ink">{c.label}</span>
                    <span className="text-[14px] text-muted">{c.value || "Cập nhật sau"}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({
  profile,
  socials,
  extra,
  exclude,
}: Pick<C, "profile" | "socials"> & { extra?: React.ReactNode; exclude?: React.ComponentProps<typeof SocialLinks>["exclude"] }) {
  return (
    <footer className="border-t border-ink/10 py-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-6 text-[12px] font-bold uppercase tracking-wide text-ink">
        <SocialLinks socials={socials} exclude={exclude} />
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="text-accent">
            {profile.firstName} {profile.lastName}
          </span>
          . Bảo lưu mọi quyền.
        </p>
        {extra}
        <p className="font-normal normal-case text-muted">Nội dung mang tính tham khảo, không phải khuyến nghị đầu tư.</p>
      </div>
    </footer>
  );
}
