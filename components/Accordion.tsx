"use client";
import { useState } from "react";
import type { Entry } from "@/content/site";

// Danh sách bấm "+" để mở, giống phần Resume của Luique. Mục đầu mở sẵn.
export default function Accordion({ title, items }: { title: string; items: Entry[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div>
      <h3 className="border-b-2 border-ink pb-5 text-center text-[22px] font-bold text-ink">{title}</h3>
      {items.map((e, i) => (
        <div key={e.title} className="relative border-b-2 border-ink">
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full py-6 pl-4 pr-14 text-left">
            <span className="block text-[18px] font-bold text-ink">{e.title}</span>
          </button>
          {open === i && (
            <div className="px-4 pb-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="hand text-[24px] font-bold text-ink">{e.sub}</span>
                {e.period && <span className="text-[13px] font-bold uppercase text-accent">{e.period}</span>}
              </div>
              <p className="mt-3 text-[15px] text-muted">{e.text}</p>
            </div>
          )}
          <span className="pointer-events-none absolute -bottom-[17px] right-0 z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-bg2 text-lg font-bold leading-none text-ink">
            {open === i ? "−" : "+"}
          </span>
        </div>
      ))}
    </div>
  );
}
