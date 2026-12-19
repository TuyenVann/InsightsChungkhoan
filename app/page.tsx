import ThemeToggle from "@/components/ThemeToggle";
import ContactForm from "@/components/ContactForm";
import { profile, about, alc, nav, services, experience, tiers, posts, contact } from "@/content/site";

const wrap = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

function SectionHead({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <div id={id} className="mb-10 max-w-2xl">
      <h2 className="text-3xl font-bold sm:text-[44px]">{title}</h2>
      {lead && <p className="mt-4 text-lg text-muted">{lead}</p>}
    </div>
  );
}

function formatDate(d: string) {
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}

export default function Home() {
  const contactRows = [
    ["Zalo", contact.zalo],
    ["Điện thoại", contact.phone],
    ["Email", contact.email],
    ["Facebook", contact.facebook],
    ["TikTok", contact.tiktok],
  ];

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
          <a href="#" className="font-display text-lg font-bold">
            {profile.brand}
          </a>
          <nav className="hidden gap-6 text-sm font-medium lg:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-muted hover:text-ink">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#lien-he" className="hidden h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-white sm:flex">
              Tham gia nhóm
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-line">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:py-24 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]">
              <p className="font-hand text-2xl text-accent">
                {profile.role}
              </p>
              <h1 className="mt-4 text-4xl font-bold sm:text-[52px]">{profile.headline}</h1>
              <p className="mt-6 max-w-xl text-lg text-muted">{profile.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#ve-minh" className="flex h-12 items-center rounded-full bg-accent px-6 font-medium text-white">
                  Tìm hiểu về mình
                </a>
                <a href="#cong-dong" className="flex h-12 items-center rounded-full border border-line px-6 font-medium">
                  Tham gia cộng đồng
                </a>
              </div>
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-8">
                {profile.stats.map((s) => (
                  <div key={s.label}>
                    <dt className="font-display text-3xl font-bold sm:text-4xl">{s.value || "—"}</dt>
                    <dd className="mt-1 text-sm text-muted">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative grid min-h-[420px] place-items-center bg-accent text-white">
              <div className="grid aspect-[4/5] w-[min(70%,380px)] place-items-center rounded-[28px] border-2 border-dashed border-white/50 bg-white/10 text-center">
                <div>
                  <p className="font-display text-7xl font-bold">T</p>
                  <p className="mt-2 font-medium">Ảnh chân dung của bạn</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Về mình */}
        <section className="py-20 sm:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <SectionHead id="ve-minh" title="Về mình" />
            <div>
              {about.paragraphs.map((p) => (
                <p key={p} className="mb-5 text-lg leading-relaxed">
                  {p}
                </p>
              ))}
              <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
                {about.facts.map((f) => (
                  <div key={f.label} className="bg-card p-5">
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="mt-1 font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ALC */}
        <section className="bg-deep py-20 text-white sm:py-28">
          <div className={wrap}>
            <div id="alc" className="grid gap-12 lg:grid-cols-2">
              <div>
                <p className="font-hand text-2xl text-accent">{alc.name}</p>
                <h2 className="mt-3 text-4xl font-bold sm:text-[52px]">{alc.tagline}</h2>
                <p className="mt-6 max-w-xl text-lg opacity-75">{alc.intro}</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {alc.sports.map((s) => (
                    <span key={s} className="rounded-full border border-white/20 px-4 py-1.5 text-sm">
                      {s}
                    </span>
                  ))}
                </div>
                {alc.tiktok ? (
                  <a href={alc.tiktok} className="mt-8 inline-flex h-12 items-center rounded-full bg-accent px-6 font-medium text-white">
                    Xem ALC trên TikTok
                  </a>
                ) : (
                  <p className="mt-8 text-sm opacity-60">Link TikTok ALC: điền sau</p>
                )}
              </div>
              <blockquote className="flex flex-col justify-center rounded-[28px] bg-accent p-8 text-white sm:p-12">
                <p className="font-display text-2xl font-bold leading-snug sm:text-3xl">“{alc.quote}”</p>
                <footer className="mt-6 font-medium">Tuyển · ALC</footer>
              </blockquote>
            </div>
            <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
              {alc.values.map((v) => (
                <div key={v.title} className="bg-deep p-7">
                  <h3 className="text-xl font-bold text-accent">{v.title}</h3>
                  <p className="mt-2 opacity-75">{v.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-sm opacity-60">Nội dung trên kênh</p>
            <p className="mt-2 text-lg">{alc.pillars.join(" · ")}</p>
          </div>
        </section>

        {/* Dịch vụ */}
        <section className="py-20 sm:py-28">
          <div className={wrap}>
            <SectionHead id="dich-vu" title="Đầu tư cùng Tuyển Insights" lead="Từ bản tin mỗi phiên tới đồng hành cùng danh mục của bạn." />
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {services.map((s) => (
                <div key={s.title} className="bg-card p-8">
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="mt-3 text-muted">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Kinh nghiệm */}
        <section className="bg-soft py-20 sm:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <SectionHead id="kinh-nghiem" title="Kinh nghiệm" lead="Những gì mình đã làm và đang làm." />
            <ol className="border-l-2 border-accent">
              {experience.map((e) => (
                <li key={e.title + e.period} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-accent bg-bg" />
                  <p className="text-sm font-medium text-muted">{e.period}</p>
                  <h3 className="mt-1 text-xl font-bold">{e.title}</h3>
                  <p className="text-muted">{e.place}</p>
                  <p className="mt-2">{e.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Cộng đồng & quyền lợi */}
        <section className="py-20 sm:py-28">
          <div className={wrap}>
            <SectionHead
              id="cong-dong"
              title="Tham gia cộng đồng Tuyển Insights"
              lead="Chọn hình thức phù hợp với bạn. Điều kiện và quyền lợi bên dưới là nội dung mẫu, bạn sẽ tự sửa trong trang quản lý."
            />
            <div className="grid gap-6 md:grid-cols-3">
              {tiers.map((t) => (
                <div
                  key={t.name}
                  className={`flex flex-col rounded-2xl border p-8 ${t.featured ? "border-transparent bg-accent text-white shadow-lg" : "border-line bg-card"}`}
                >
                  <p className={`text-sm font-medium ${t.featured ? "" : "text-muted"}`}>{t.note}</p>
                  <h3 className="mt-2 text-2xl font-bold">{t.name}</h3>
                  <p className="mt-4 font-display text-3xl font-bold">{t.price}</p>
                  <p className="mt-6 text-sm font-semibold">Điều kiện</p>
                  <ul className="mt-2 space-y-1.5">
                    {t.conditions.map((c) => (
                      <li key={c} className="flex gap-2">
                        <span aria-hidden="true">·</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm font-semibold">Quyền lợi</p>
                  <ul className="mt-2 flex-1 space-y-1.5">
                    {t.benefits.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span aria-hidden="true">✓</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#lien-he"
                    className={`mt-8 flex h-12 items-center justify-center rounded-full font-medium ${t.featured ? "bg-white text-[#262626]" : "border border-line"}`}
                  >
                    Đăng ký
                  </a>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-dashed border-line p-6 text-muted">
              Khu vực cảm nhận khách hàng sẽ hiện ở đây khi bạn thêm cảm nhận thật từ trang quản lý.
            </div>
          </div>
        </section>

        {/* Bài viết */}
        <section className="border-t border-line py-20 sm:py-28">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHead id="bai-viet" title="Góc chứng khoán" lead="Nhận định, kiến thức và góc nhìn ngành. Các bài dưới đây là bài mẫu." />
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((p) => (
                <article key={p.title} className="flex flex-col rounded-2xl border border-line bg-card p-6">
                  <p className="flex gap-3 text-sm text-muted">
                    <span className="rounded-full bg-accent/15 px-2.5 text-accent">{p.tag}</span>
                    {formatDate(p.date)}
                  </p>
                  <h3 className="mt-4 text-xl font-bold">{p.title}</h3>
                  <p className="mt-2 flex-1 text-muted">{p.excerpt}</p>
                  <span className="mt-6 font-medium">Đọc tiếp →</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Liên hệ */}
        <section className="bg-deep py-20 text-white sm:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div id="lien-he">
              <h2 className="text-3xl font-bold sm:text-[44px]">Bắt đầu cùng mình</h2>
              <p className="mt-4 max-w-lg text-lg opacity-75">Để lại thông tin, mình sẽ liên hệ lại để tư vấn hình thức phù hợp.</p>
              <dl className="mt-10 grid gap-4 sm:grid-cols-2">
                {contactRows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm opacity-60">{k}</dt>
                    <dd className="font-medium">{v || "Điền sau"}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="text-ink">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className={`${wrap} flex flex-wrap justify-between gap-4 text-sm text-muted`}>
          <p>© {new Date().getFullYear()} {profile.brand}</p>
          <p>Nội dung trên trang mang tính tham khảo, không phải khuyến nghị đầu tư.</p>
        </div>
      </footer>
    </>
  );
}
