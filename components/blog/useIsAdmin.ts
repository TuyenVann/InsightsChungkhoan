"use client";
import { useEffect, useState } from "react";

// Trang blog dựng tĩnh cho mọi người; nút chỉ admin thấy (Viết bài, Sửa bài) hỏi /api/me sau khi trang hiện.
// Một promise dùng chung cho cả trang nên chỉ gọi một lần.
let pending: Promise<boolean> | null = null;

function fetchIsAdmin() {
  pending ??= fetch("/api/me", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { admin: false }))
    .then((d: { admin?: boolean }) => !!d.admin)
    .catch(() => false);
  return pending;
}

export function useIsAdmin() {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    let live = true;
    fetchIsAdmin().then((v) => live && setAdmin(v));
    return () => {
      live = false;
    };
  }, []);
  return admin;
}
