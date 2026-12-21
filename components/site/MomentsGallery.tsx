"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { MOMENT_CATEGORIES, type Moment, type MomentCategory } from "@/modules/moments/moment.types";
import type { GalleryText } from "@/lib/i18n/dictionary";

type Filter = "all" | MomentCategory;

const fmtDate = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

/** Chữ thay thế cho ảnh: chú thích, không có thì nhóm + ngày (theo ngôn ngữ trang). */
const altOf = (m: Moment, t: GalleryText) => m.caption || `${t.categories[m.category]} · ${fmtDate(m.taken_on)}`;

/** Gom theo năm trong một lượt (danh sách đã sắp mới nhất trước). */
function byYear(list: Moment[]) {
  const out: { year: string; items: Moment[] }[] = [];
  for (const m of list) {
    const year = m.taken_on.slice(0, 4);
    const last = out[out.length - 1];
    if (last?.year === year) last.items.push(m);
    else out.push({ year, items: [m] });
  }
  return out;
}

/**
 * Xếp kiểu Pinterest: lần lượt đặt từng ảnh vào cột đang thấp nhất. Chiều cao tính từ width/height đã lưu
 * (cột rộng bằng nhau nên chỉ cần tỉ lệ h/w), không phải chờ ảnh tải. O(n·k) với k ≤ 5 cột.
 * Nhờ vậy đọc từ trái sang phải vẫn đúng thứ tự thời gian và các cột dài gần bằng nhau.
 */
function toColumns(items: Moment[], k: number): Moment[][] {
  const cols: Moment[][] = Array.from({ length: k }, () => []);
  const heights = new Array<number>(k).fill(0);
  const GAP = 0.04; // khoảng cách giữa ảnh, tính theo bề rộng cột
  for (const m of items) {
    let c = 0;
    for (let i = 1; i < k; i++) if (heights[i] < heights[c] - 1e-6) c = i;
    cols[c].push(m);
    heights[c] += m.height / m.width + GAP;
  }
  return cols;
}

/** Số cột theo cỡ màn hình (giống Pinterest: ảnh nhỏ, nhiều cột). */
const LAYOUTS = [
  { cols: 2, className: "flex gap-2 md:hidden", sizes: "50vw" },
  { cols: 3, className: "hidden gap-3 md:flex lg:hidden", sizes: "33vw" },
  { cols: 4, className: "hidden gap-4 lg:flex xl:hidden", sizes: "25vw" },
  { cols: 5, className: "hidden gap-4 xl:flex", sizes: "(max-width: 1536px) 20vw, 280px" },
] as const;

// Lưới ảnh kiểu Pinterest, lọc theo nhóm, bấm ảnh mở lightbox.
export default function MomentsGallery({ moments, t }: { moments: Moment[]; t: GalleryText }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);

  const counts = useMemo(() => {
    const c = { all: moments.length } as Record<Filter, number>;
    for (const m of moments) c[m.category] = (c[m.category] ?? 0) + 1;
    return c;
  }, [moments]);
  const shown = useMemo(() => (filter === "all" ? moments : moments.filter((m) => m.category === filter)), [moments, filter]);
  // Dựng sẵn bố cục cho từng cỡ màn hình; CSS chọn cái hiện ra nên không nháy bố cục lúc tải.
  // Ảnh trong bố cục bị ẩn (display:none) có loading="lazy" nên trình duyệt không tải.
  const years = useMemo(() => byYear(shown).map((y) => ({ ...y, layouts: LAYOUTS.map((l) => toColumns(y.items, l.cols)) })), [shown]);
  // Vị trí trong `shown` để lightbox đi tới/lui đúng thứ tự đang xem.
  const indexOf = useMemo(() => new Map(shown.map((m, i) => [m.id, i])), [shown]);

  const tabs: { value: Filter; label: string }[] = [{ value: "all", label: t.all }, ...MOMENT_CATEGORIES.map((c) => ({ value: c.value, label: t.categories[c.value] }))];

  if (moments.length === 0) {
    return (
      <div className="reveal card mx-auto max-w-xl text-center">
        <p className="hand text-[30px] font-bold text-ink">{t.emptyTitle}</p>
        <p className="mt-2">{t.emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-12 flex flex-wrap justify-center gap-3" role="tablist" aria-label={t.filterLabel}>
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={filter === t.value}
            onClick={() => setFilter(t.value)}
            disabled={!counts[t.value]}
            className={`rounded-full border-2 border-line px-5 py-2 text-[13px] font-bold uppercase tracking-wide shadow-[3px_3px_0_var(--shadow)] transition-colors disabled:opacity-40 ${
              filter === t.value ? "bg-accent text-white" : "bg-bg2 text-ink hover:text-accent"
            }`}
          >
            {t.label} <span className="opacity-70">{counts[t.value] ?? 0}</span>
          </button>
        ))}
      </div>

      {years.map(({ year, items, layouts }) => (
        <section key={year} className="mb-14" aria-label={`${t.year} ${year}`}>
          <h2 className="mb-6 flex items-center gap-4 text-[26px] font-bold text-ink">
            {year}
            <span className="h-[2px] w-24 bg-ink" aria-hidden="true" />
            <span className="text-[13px] font-normal text-muted">{items.length} {t.photos}</span>
          </h2>
          {LAYOUTS.map((l, i) => (
            <Masonry key={l.cols} cols={layouts[i]} className={l.className} sizes={l.sizes} t={t} onOpen={(m) => setOpen(indexOf.get(m.id)!)} />
          ))}
        </section>
      ))}

      {open !== null && shown[open] && <Lightbox list={shown} index={open} t={t} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function Masonry({ cols, className, sizes, t, onOpen }: { cols: Moment[][]; className: string; sizes: string; t: GalleryText; onOpen: (m: Moment) => void }) {
  return (
    <div className={className}>
      {cols.map((col, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-2 md:gap-3 lg:gap-4">
          {col.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onOpen(m)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-ink/5 text-left"
            >
              <Image src={m.url} alt={altOf(m, t)} width={m.width} height={m.height} sizes={sizes} className="h-auto w-full" />
              {/* Rê chuột: ảnh tối nhẹ như Pinterest, hiện chú thích và ngày. */}
              <span className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/25" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 p-3 text-[13px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [text-shadow:0_1px_3px_rgba(0,0,0,.6)]">
                {m.caption && <b className="block">{m.caption}</b>}
                {fmtDate(m.taken_on)} · {t.categories[m.category]}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function Lightbox({ list, index, t, onIndex, onClose }: { list: Moment[]; index: number; t: GalleryText; onIndex: (i: number) => void; onClose: () => void }) {
  const m = list[index];
  const go = useCallback((d: number) => onIndex((index + d + list.length) % list.length), [index, list.length, onIndex]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  // Portal ra <body>: tránh bị kẹt trong stacking context của section (header nằm đè lên).
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={altOf(m, t)} className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white backdrop-blur-sm" onClick={onClose}>
      <div className="flex items-center justify-between p-4 text-[13px]">
        <span className="opacity-70">
          {index + 1} / {list.length}
        </span>
        <button type="button" onClick={onClose} aria-label={t.close} className="grid h-11 w-11 place-items-center rounded-full border border-white/30">
          <svg className="h-5 w-5" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
      <div className="relative min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
        <Image key={m.id} src={m.url} alt={altOf(m, t)} fill sizes="100vw" className="object-contain" />
        {list.length > 1 && (
          <>
            <NavBtn side="left" label={t.prev} onClick={() => go(-1)} />
            <NavBtn side="right" label={t.next} onClick={() => go(1)} />
          </>
        )}
      </div>
      <div className="mx-auto w-full max-w-3xl p-5 text-center" onClick={(e) => e.stopPropagation()}>
        {m.caption && <p className="text-[17px] font-bold">{m.caption}</p>}
        <p className="mt-1 text-[13px] opacity-70">
          {fmtDate(m.taken_on)} · {t.categories[m.category]}
        </p>
        {m.story && <p className="mx-auto mt-3 max-h-32 max-w-2xl overflow-y-auto whitespace-pre-line text-[15px] opacity-90">{m.story}</p>}
      </div>
    </div>,
    document.body,
  );
}

function NavBtn({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/40 hover:bg-black/60 ${side === "left" ? "left-3" : "right-3"}`}
    >
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={side === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}
