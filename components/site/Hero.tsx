import Image from "next/image";
import TypedRole from "@/components/TypedRole";
import Dots from "@/components/Dots";
import SocialLinks from "@/components/SocialLinks";
import type { SiteContent } from "@/modules/content/content.types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { Ghost, assetUrl } from "./Heading";

// Mặt nạ: nửa dưới tròn theo vòng xanh, nửa trên để đầu ảnh "vượt" ra khỏi vòng.
const portraitMask = {
  WebkitMaskImage: "radial-gradient(circle closest-side, #000 99.5%, transparent 100%), linear-gradient(#000, #000)",
  WebkitMaskSize: "100% 80%, 100% 60%",
  WebkitMaskPosition: "bottom, top",
  WebkitMaskRepeat: "no-repeat",
  maskImage: "radial-gradient(circle closest-side, #000 99.5%, transparent 100%), linear-gradient(#000, #000)",
  maskSize: "100% 80%, 100% 60%",
  maskPosition: "bottom, top",
  maskRepeat: "no-repeat",
} as const;

/** Đầu trang có ảnh chân dung. `actions` là các nút bên dưới lời giới thiệu, mỗi trang tự chọn. */
export default function Hero({
  profile,
  socials,
  actions,
  t,
}: Pick<SiteContent, "profile" | "socials"> & { actions: React.ReactNode; t: Dictionary }) {
  // Trang chủ là trang tư vấn: không hiện GitHub.
  return (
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
            {t.hero.hello} <span className="text-accent">{t.hero.iAm}</span>
          </p>
          <h1 className="reveal name mt-4">
            <span className="fill">{profile.firstName}</span> <span className="out">{profile.lastName}</span>
          </h1>
          <p className="reveal mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-[14px] font-bold uppercase text-ink">{t.hero.roleLead}</span>
            <TypedRole roles={profile.roles} />
          </p>
          <p className="reveal mt-7 max-w-[520px] text-muted">{profile.intro}</p>
          <SocialLinks socials={socials} exclude={["github"]} later={t.socials.later} className="reveal mt-7" />
          <div className="reveal mt-10 flex flex-wrap items-center gap-3">{actions}</div>
        </div>

        <div className="reveal relative mx-auto w-full max-w-[520px]">
          <Dots cols={5} rows={6} className="absolute right-0 top-[8%]" />
          <Dots cols={5} rows={5} className="absolute bottom-[2%] left-[-6%]" />
          <div className="relative aspect-[1/1.25] w-full">
            <div className="absolute bottom-0 left-0 aspect-square w-full rounded-full bg-accent" />
            <div className="absolute inset-0" style={portraitMask}>
              {/* Ảnh LCP: next/image tự chọn kích thước theo màn hình, ưu tiên tải trước. */}
              <Image
                src={assetUrl(profile.portrait)}
                alt={`${t.hero.portraitAlt} ${profile.firstName} ${profile.lastName}`}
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
  );
}
