"use client";
import { usePathname } from "next/navigation";
import { LOCALES, switchLocalePath, type Locale } from "@/lib/i18n/locale";

// Nút VI | EN cạnh nút sáng/tối: mở cùng trang ở ngôn ngữ kia (giữ #mục đang xem).
// Dùng <a> thường vì hai ngôn ngữ là hai root layout (lang khác nhau), Next tải lại trang khi chuyển.
export default function LangToggle({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  return (
    <div role="group" aria-label={label} className="flex h-11 items-center text-[13px] font-bold uppercase tracking-wide">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="mx-1.5 h-3.5 w-[2px] bg-ink/30" aria-hidden="true" />}
          {l === locale ? (
            <span aria-current="true" className="text-accent">
              {l}
            </span>
          ) : (
            <a
              href={switchLocalePath(pathname, l)}
              hrefLang={l}
              lang={l}
              onClick={(e) => {
                if (!location.hash) return;
                e.preventDefault();
                location.href = switchLocalePath(pathname, l) + location.hash;
              }}
              className="text-ink transition-colors hover:text-accent"
            >
              {l}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}
