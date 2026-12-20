"use client";
import { useEffect, useState } from "react";

// Dòng chữ viết tay tự gõ lần lượt các vai trò.
export default function TypedRole({ roles }: { roles: string[] }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(roles[0].length);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const word = roles[i];
    const t = setTimeout(
      () => {
        if (!del && n === word.length) setDel(true);
        else if (del && n === 0) {
          setDel(false);
          setI((i + 1) % roles.length);
        } else setN(n + (del ? -1 : 1));
      },
      !del && n === word.length ? 1800 : del ? 45 : 90
    );
    return () => clearTimeout(t);
  }, [i, n, del, roles]);
  return (
    <span className="hand text-[32px] font-bold text-ink">
      {roles[i].slice(0, n)}
      <span className="blink">|</span>
    </span>
  );
}
