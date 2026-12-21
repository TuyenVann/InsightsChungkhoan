"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import LangToggle from "./LangToggle";
import Dots from "./Dots";
import SocialLinks from "./SocialLinks";
import type { socials as Socials } from "@/content/site";
import type { ComponentProps } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

type Item = { href: string; label: string };

// Logo bên trái; bên phải là nút VI | EN và nút sáng/tối. Có `menu` thì thêm nút ☰ mở panel bên phải (trang chủ tư vấn không truyền menu).
// `menu` đã đổi đường dẫn theo ngôn ngữ ở phía server.
export default function Header({
  brand,
  menu,
  socials,
  exclude,
  locale,
  t,
}: {
  brand: string;
  menu?: Item[];
  socials: typeof Socials;
  exclude?: ComponentProps<typeof SocialLinks>["exclude"];
  locale: Locale;
  t: Dictionary["header"];
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition-colors ${scrolled ? "bg-bg/85 backdrop-blur" : ""}`}>
        <div className="flex h-[88px] items-center justify-between px-6 sm:px-8">
          <Link href={localizeHref("/", locale)} className="flex items-center gap-2 text-[26px] font-bold uppercase tracking-wide text-ink">
            {brand}
            <span className="mt-1 h-2 w-2 rounded-full border-2 border-accent" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <LangToggle locale={locale} label={t.lang} />
            <ThemeToggle label={t.theme} />
            {menu && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={t.openMenu}
                aria-expanded={open}
                className="grid h-11 w-11 place-items-center text-ink"
              >
                <svg className="h-6 w-8" viewBox="0 0 32 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M2 7h28M2 17h28" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {menu && (
        <>
          <div
            className={`fixed inset-0 z-50 bg-black/30 transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
            onClick={() => setOpen(false)}
          />
          <nav
            aria-label={t.mainMenu}
            className={`fixed inset-y-0 right-0 z-50 w-full max-w-[520px] overflow-y-auto bg-bg2 transition-transform duration-500 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.closeMenu}
              className="absolute right-6 top-4 grid h-16 w-16 place-items-center rounded-full border border-ink/30 text-ink"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <Dots cols={4} rows={6} className="absolute left-4 top-0" />
            <div className="relative ml-[22%] mt-[140px] min-h-[620px] border-l-2 border-ink pb-16 pl-[18%] pt-20">
              <span className="absolute -left-[15px] -top-[14px] h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" />
              <ul className="space-y-3">
                {menu.map((m) => (
                  <li key={m.href}>
                    <Link
                      href={m.href}
                      onClick={() => setOpen(false)}
                      className="text-[26px] font-bold uppercase tracking-wide text-ink transition-colors hover:text-accent"
                    >
                      {m.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <SocialLinks socials={socials} exclude={exclude} later={t.later} className="mt-10" />
              <span className="absolute -bottom-[14px] -left-[15px] h-7 w-7 rounded-full border-2 border-ink bg-bg2 shadow-[3px_3px_0_var(--shadow)]" />
            </div>
          </nav>
        </>
      )}
    </>
  );
}
