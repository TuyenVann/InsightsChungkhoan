"use client";
import { useEffect } from "react";

// Cho các phần tử có class "reveal" hiện dần khi cuộn tới.
export default function Reveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    document.documentElement.classList.add("rv");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.12 }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return null;
}
