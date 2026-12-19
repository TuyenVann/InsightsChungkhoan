import ThemeToggle from "@/components/ThemeToggle";
import HeroChart from "@/components/HeroChart";
import ContactForm from "@/components/ContactForm";
import { profile, nav, services, experience, tiers, posts, contact } from "@/content/site";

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
            <a href="#lien-he" className="hidden h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-bg sm:flex">
              Tham gia nhóm
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id="gioi-thieu" className="border-b border-line">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:py-24 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]">
              <p className="font-medium text-muted">
                {profile.name} · {profile.role}
              </p>
              <h1 className="mt-4 text-4xl font-bold sm:text-[52px]">{profile.headline}</h1>
              <p className="mt-6 max-w-xl text-lg text-muted">{profile.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cong-dong" className="flex h-12 items-center rounded-full bg-ink px-6 font-medium text-bg">
                  Xem quyền lợi khách hàng
                </a>
                <a href="#bai-viet" className="flex h-12 items-center rounded-full border border-line px-6 font-medium">
                  Đọc nhận định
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
            <div className="relative min-h-[360px] bg-mint text-mint-ink">
              <div className="absolute inset-0 p-6 sm:p-10">
                <HeroChart />
              </div>
              <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-full bg-white/90 py-2 pl-2 pr-5 text-[#0a0a0a] shadow-sm sm:bottom-10 sm:left-10">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#0a0a0a] font-display text-lg font-bold text-[#b8f5d0]">
                  T
                </span>
                <span className="text-sm">
                  <b className="block">Ảnh của bạn</b>
                  sẽ đặt ở đây
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Dịch vụ */}
        <section className="py-20 sm:py-28">
          <div className={wrap}>
            <SectionHead id="dich-vu" title="Mình có thể giúp gì cho bạn" lead="Từ bản tin mỗi phiên tới đồng hành cùng danh mục của bạn." />
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {services.map((s) => (
                <div key={s.title} className="bg-bg p-8">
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
            <ol className="border-l-2 border-ink">
              {experience.map((e) => (
                <li key={e.title + e.period} className="relative pb-10 pl-8 last:pb-0">
                  <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-ink bg-mint" />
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
                  className={`flex flex-col rounded-2xl border p-8 ${t.featured ? "border-transparent bg-mint text-mint-ink" : "border-line bg-card"}`}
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
                    className={`mt-8 flex h-12 items-center justify-center rounded-full font-medium ${t.featured ? "bg-[#0a0a0a] text-[#b8f5d0]" : "border border-line"}`}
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
                    <span className="rounded-full bg-mint px-2.5 text-[#0a0a0a]">{p.tag}</span>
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
        <section className="bg-ink py-20 text-bg sm:py-28">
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
