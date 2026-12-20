import Image from "next/image";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import TypedRole from "@/components/TypedRole";
import Dots from "@/components/Dots";
import SocialLinks from "@/components/SocialLinks";
import Works from "@/components/Works";
import Accordion from "@/components/Accordion";
import ContactForm from "@/components/ContactForm";
import { Arrow, Check, Glyph } from "@/components/Icons";
import { getPublicContentService } from "@/lib/container";

function Title({ title, small, hand }: { title: string; small: string; hand: string }) {
  return (
    <div className="reveal mb-14">
      <h2 className="m-title">{title}</h2>
      <p className="m-sub">
        <small>{small}</small>
        <span>{hand}</span>
      </p>
    </div>
  );
}

// Đường dẫn ảnh nhập trong Admin: "images/a.webp" → "/images/a.webp"; link http(s) giữ nguyên.
const assetUrl = (src: string) => (/^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `/${src}`);

const Ghost = ({ text }: { text: string }) => (
  <span className="ghost" aria-hidden="true">
    {text}
  </span>
);

export default async function Home() {
  const {
    profile, links, socials, menu, about, services, skills, workTabs, works, alc,
    education, experience, testimonials, tiers, posts, contact,
  } = await getPublicContentService().getSiteContent();
  return (
    <>
      <Header brand={profile.brand} menu={menu} socials={socials} />
      <Reveal />

      <main>
        {/* Đầu trang */}
        <section id="home" className="sec sec-grad-top flex min-h-screen items-center !pb-24 !pt-32">
          <Ghost text={profile.backdrop} />
          <div className="wrap grid items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative lg:pl-24">
              <div className="absolute bottom-[-40px] left-0 top-[-60px] hidden w-7 lg:block" aria-hidden="true">
                <span className="absolute bottom-3 left-[13px] top-3 w-[2px] bg-ink" />
                <span className="absolute left-0 top-0 h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" />
                <span className="absolute bottom-0 left-0 h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" />
              </div>
              <Dots cols={6} rows={7} className="absolute -bottom-36 -left-16 hidden lg:block" />
              <p className="reveal mb-6 inline-block rounded-full border-2 border-line bg-accent px-5 py-2 text-[12px] font-bold uppercase tracking-wide text-white shadow-[3px_3px_0_var(--shadow)]">
                {profile.badge}
              </p>
              <p className="reveal text-[14px] font-bold uppercase tracking-wide text-ink">
                Xin chào, <span className="text-accent">mình là</span>
              </p>
              <h1 className="reveal name mt-4">
                <span className="fill">{profile.firstName}</span> <span className="out">{profile.lastName}</span>
              </h1>
              <p className="reveal mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-[14px] font-bold uppercase text-ink">Mình là</span>
                <TypedRole roles={profile.roles} />
              </p>
              <p className="reveal mt-7 max-w-[520px] text-muted">{profile.intro}</p>
              <SocialLinks socials={socials} className="reveal mt-7" />
              <div className="reveal mt-10 flex flex-wrap items-center gap-0">
                <a href={links.zaloGroup} target="_blank" rel="noreferrer" className="btn">Tham gia nhóm Zalo</a>
                <span className="h-[2px] w-10 bg-ink" aria-hidden="true" />
                <a href="#ve-minh" className="lnk pl-5">Về mình</a>
              </div>
            </div>

            <div className="reveal relative mx-auto w-full max-w-[520px]">
              <Dots cols={5} rows={6} className="absolute right-0 top-[8%]" />
              <Dots cols={5} rows={5} className="absolute bottom-[2%] left-[-6%]" />
              <div className="relative aspect-[1/1.25] w-full">
                <div className="absolute bottom-0 left-0 aspect-square w-full rounded-full bg-accent" />
                <div
                  className="absolute inset-0"
                  style={{
                    WebkitMaskImage:
                      "radial-gradient(circle closest-side, #000 99.5%, transparent 100%), linear-gradient(#000, #000)",
                    WebkitMaskSize: "100% 80%, 100% 60%",
                    WebkitMaskPosition: "bottom, top",
                    WebkitMaskRepeat: "no-repeat",
                    maskImage:
                      "radial-gradient(circle closest-side, #000 99.5%, transparent 100%), linear-gradient(#000, #000)",
                    maskSize: "100% 80%, 100% 60%",
                    maskPosition: "bottom, top",
                    maskRepeat: "no-repeat",
                  }}
                >
                  {/* Ảnh LCP: next/image tự chọn kích thước theo màn hình, ưu tiên tải trước. */}
                  <Image
                    src={assetUrl(profile.portrait)}
                    alt={`Ảnh chân dung ${profile.firstName} ${profile.lastName}`}
                    width={1000}
                    height={1275}
                    sizes="(max-width: 1024px) 90vw, 500px"
                    priority
                    className="absolute bottom-0 left-1/2 h-auto w-[96%] -translate-x-1/2"
                  />
                </div>
              </div>
              {profile.stats.map((s, i) => (
                <div
                  key={s.bottom}
                  className={`absolute flex items-center gap-3 rounded-full border-2 border-line bg-bg2 px-7 py-3 shadow-[4px_4px_0_var(--shadow)] ${i === 0 ? "bottom-[16%] left-[-8%]" : "bottom-[4%] right-[-6%]"}`}
                >
                  <span className="text-[40px] font-bold leading-none text-ink">
                    {s.value}
                    {s.plus && <span className="ml-1 text-accent">+</span>}
                  </span>
                  <span className="text-[12px] font-bold uppercase leading-tight text-ink">
                    {s.top}
                    <br />
                    <span className="text-accent">{s.bottom}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Về mình */}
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
              <ul className="reveal grid content-center gap-6">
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
            </div>
          </div>
        </section>

        {/* Dịch vụ */}
        <section id="dich-vu" className="sec sec-grad-top">
          <Ghost text="Dịch vụ" />
          <div className="wrap">
            <Title title="Mình làm gì" small="Các" hand="dịch vụ" />
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {services.map((s) => (
                <div key={s.title} className="reveal card flex flex-col !pb-24">
                  <p className="kicker">{s.kicker}</p>
                  <h3 className="mt-8">{s.title}</h3>
                  <p className="mt-4">{s.text}</p>
                  <a href={s.link} {...(s.link.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="lnk absolute bottom-8 left-[34px] inline-flex items-center gap-2 !normal-case !text-[14px]">
                    {s.linkLabel} <Arrow className="h-4 w-4 text-accent" />
                  </a>
                  <Dots cols={4} rows={4} className="absolute bottom-4 right-4 opacity-80" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Kỹ năng */}
        <section id="ky-nang" className="sec sec-grad-bottom">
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

        {/* Dự án & ALC */}
        <section id="du-an" className="sec sec-grad-top">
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

        {/* Hành trình */}
        <section id="hanh-trinh" className="sec sec-grad-bottom">
          <Ghost text="Hành trình" />
          <div className="wrap">
            <Title title="Hành trình" small="Câu" hand="chuyện nghề" />
            <div className="reveal grid gap-14 md:grid-cols-2">
              <Accordion title="Học vấn" items={education} />
              <Accordion title="Kinh nghiệm" items={experience} />
            </div>
          </div>
        </section>

        {testimonials.length > 0 && (
          <section id="cam-nhan" className="sec sec-grad-top">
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
        )}

        {/* Cộng đồng */}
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
                  <a href={t.href} {...(t.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="btn btn-accent w-full">
                    {t.cta} <Arrow className="h-4 w-4" />
                  </a>
                  <Dots cols={3} rows={4} className="absolute bottom-24 right-3 opacity-60" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bài viết */}
        <section id="bai-viet" className="sec sec-grad-bottom">
          <Ghost text="Bài viết" />
          <div className="wrap">
            <Title title="Góc chứng khoán" small="Nhận" hand="định & kiến thức" />
            <div className="grid gap-8 md:grid-cols-3">
              {posts.map((p, i) => (
                <article key={p.title} className="reveal card !p-6">
                  <p className="kicker">{p.date}</p>
                  <h3 className="mt-3">{p.title}</h3>
                  <p className="mt-3">{p.excerpt}</p>
                  <span className="lnk mt-5 inline-flex items-center gap-2 !normal-case !text-[14px]">
                    Đọc tiếp <Arrow className="h-4 w-4 text-accent" />
                  </span>
                  <div className="mt-6 grid aspect-[16/9] place-items-center rounded-xl" style={{ background: ["#d9dce1", "#cfe9e1", "#ffdfb0"][i % 3] }}>
                    <span className="hand text-[36px] font-bold text-black/60">{p.art}</span>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-[13px] text-muted">Các bài trên là bài mẫu.</p>
            <div className="reveal mt-8 text-center">
              <a href="#bai-viet" className="btn">Xem tất cả</a>
            </div>
          </div>
        </section>

        {/* Liên hệ */}
        <section id="lien-he" className="sec sec-grad-top">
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
      </main>

      <footer className="border-t border-ink/10 py-10">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 text-[12px] font-bold uppercase tracking-wide text-ink">
          <SocialLinks socials={socials} />
          <p>
            © {new Date().getFullYear()} <span className="text-accent">{profile.firstName} {profile.lastName}</span>. Bảo lưu mọi quyền.
          </p>
          <p className="normal-case font-normal text-muted">Nội dung mang tính tham khảo, không phải khuyến nghị đầu tư.</p>
        </div>
      </footer>
    </>
  );
}
