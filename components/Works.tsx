"use client";
import { useState } from "react";
import type { Work } from "@/content/site";
import Dots from "./Dots";
import { Arrow } from "./Icons";

const tints = ["#cfe9e1", "#ffdfb0", "#d9dce1", "#fbf0a6", "#e6d9f2", "#f6d4cc"];

// Lưới dự án có tab lọc như phần Portfolio của Luique. Ảnh thật sẽ thêm từ trang quản lý.
export default function Works({ tabs, works, seeMore }: { tabs: { id: string; label: string }[]; works: Work[]; seeMore: string }) {
  const [tab, setTab] = useState("all");
  const shown = works.filter((w) => tab === "all" || w.cat === tab);
  return (
    <>
      <div className="mb-12 mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`min-h-11 border-b-2 px-1 text-[13px] font-bold uppercase tracking-wide ${tab === t.id ? "border-accent text-accent" : "border-transparent text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((w) => (
          <article key={w.title} className="card !p-6">
            <div
              className="grid aspect-[16/10] place-items-center overflow-hidden rounded-xl"
              style={{ background: tints[works.indexOf(w) % tints.length] }}
            >
              <span className="hand text-[44px] font-bold text-black/70">{w.art}</span>
            </div>
            <p className="kicker kicker-accent mt-6">{w.tags}</p>
            <h3 className="mt-2">{w.title}</h3>
            <p className="mt-3">{w.text}</p>
            <span className="lnk mt-6 inline-flex items-center gap-2">
              {seeMore} <Arrow className="h-4 w-4 text-accent" />
            </span>
            <Dots cols={4} rows={4} className="absolute bottom-4 right-4 opacity-80" />
          </article>
        ))}
      </div>
    </>
  );
}
