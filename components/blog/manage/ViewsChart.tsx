"use client";
import { useState } from "react";

const num = (n: number) => n.toLocaleString("vi-VN");
/** "2026-12-24" → "24/12" */
const short = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;

/** Cột lượt xem mỗi ngày. Rê chuột, chạm hoặc dùng phím Tab vào cột để xem số của ngày đó. */
export default function ViewsChart({ daily }: { daily: { day: string; views: number }[] }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(...daily.map((d) => d.views), 1);
  const tip = at === null ? undefined : daily[at];
  return (
    <figure className="mg-chart">
      <div className="plot" onMouseLeave={() => setAt(null)}>
        <span className="max">{num(max)}</span>
        {daily.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${short(d.day)}: ${num(d.views)} lượt xem`}
            onMouseEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            onClick={() => setAt(i)}
          >
            <i style={{ height: `${(d.views / max) * 100}%` }} />
          </button>
        ))}
        {tip && (
          <div className="tip" style={{ left: `clamp(70px, ${((at! + 0.5) / daily.length) * 100}%, calc(100% - 70px))` }}>
            <b>{num(tip.views)}</b> lượt xem · {short(tip.day)}
          </div>
        )}
      </div>
      <figcaption>
        <span>{short(daily[0].day)}</span>
        <span>{short(daily[daily.length - 1].day)}</span>
      </figcaption>
    </figure>
  );
}
