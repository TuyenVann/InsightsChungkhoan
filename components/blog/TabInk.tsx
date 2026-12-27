"use client";
import { useLayoutEffect, useRef } from "react";

/** Vị trí gạch chân lúc thanh tab cũ biến mất. Mỗi tab là một trang riêng nên thanh tab mới bắt đầu trượt từ đây. */
const last = new Map<string, { x: number; width: number; scroll: number; at: number }>();
/** Lâu hơn mức này là người đọc đã ghé trang khác, không trượt nữa. */
const FRESH_MS = 1500;

const SELECTED = '[aria-current="page"], [aria-pressed="true"]';

/**
 * Gạch chân đen của thanh .b-tabs, trượt sang tab được chọn. Đặt làm phần tử cuối trong thanh tab.
 * Bấm là trượt ngay, không chờ trang mới tải xong. Chưa có JS thì CSS tự gạch chân tab đang chọn.
 */
export default function TabInk({ group, active }: { group: string; active: string }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ink = ref.current!;
    const nav = ink.parentElement!;
    const place = (x: number, width: number) => {
      ink.style.transform = `translateX(${x}px)`;
      ink.style.width = `${width}px`;
    };
    let goal: HTMLElement | null = null;
    const moveTo = (tab: HTMLElement) => {
      goal?.removeAttribute("data-goal");
      goal = tab;
      tab.setAttribute("data-goal", "");
      place(tab.offsetLeft, tab.offsetWidth);
    };

    const selected = nav.querySelector<HTMLElement>(SELECTED);
    if (!selected) return;
    // Lần đầu hiện ra: đặt thẳng vào chỗ bắt đầu, không trượt từ mép trái.
    if (!("ink" in nav.dataset)) {
      const from = last.get(group);
      const fresh = from && Date.now() - from.at < FRESH_MS ? from : null;
      ink.style.transition = "none";
      place(fresh?.x ?? selected.offsetLeft, fresh?.width ?? selected.offsetWidth);
      if (fresh) nav.scrollLeft = fresh.scroll;
      ink.getBoundingClientRect();
      ink.style.transition = "";
      nav.dataset.ink = "";
    }
    moveTo(selected);
    // Điện thoại: thanh tab cuộn ngang, đưa tab đang chọn vào giữa.
    nav.scrollTo({ left: selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2, behavior: "smooth" });

    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const tab = (e.target as Element).closest<HTMLElement>("a, button");
      if (tab) moveTo(tab);
    };
    nav.addEventListener("click", onClick);
    // Font tải xong hoặc đổi cỡ màn hình làm chữ rộng ra.
    const resize = new ResizeObserver(() => goal && place(goal.offsetLeft, goal.offsetWidth));
    resize.observe(nav);
    for (const tab of nav.querySelectorAll("a, button")) resize.observe(tab);

    return () => {
      nav.removeEventListener("click", onClick);
      resize.disconnect();
      goal?.removeAttribute("data-goal");
      const box = ink.getBoundingClientRect();
      last.set(group, { x: box.left - nav.getBoundingClientRect().left + nav.scrollLeft, width: box.width, scroll: nav.scrollLeft, at: Date.now() });
    };
  }, [group, active]);

  return <i ref={ref} className="b-ink" aria-hidden="true" />;
}
