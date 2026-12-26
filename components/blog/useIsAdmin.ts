"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Trang blog dựng tĩnh cho mọi người; nút chỉ admin thấy (Viết bài, Sửa bài, menu tài khoản) hỏi /api/me sau khi trang hiện.
// Trạng thái dùng chung cho cả trang: các component cùng nghe một nguồn, mỗi đường dẫn chỉ hỏi một lần.
// Hỏi lại khi đổi trang và sau khi đăng nhập, đặt ngay về khách khi bấm Đăng xuất, nên không cần tải lại trang.
let admin = false;
let askedFor: string | null = null;
const listeners = new Set<(v: boolean) => void>();

function set(v: boolean) {
  admin = v;
  listeners.forEach((l) => l(v));
}

function ask(path: string) {
  if (askedFor === path) return;
  askedFor = path;
  fetch("/api/me", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { admin: false }))
    .then((d: { admin?: boolean }) => askedFor === path && set(!!d.admin))
    .catch(() => askedFor === path && (askedFor = null)); // mất mạng: lần đổi trang sau hỏi lại
}

/**
 * Gọi khi gửi form đăng nhập. Đăng nhập xong thường quay về đúng trang vừa hỏi (lúc còn là khách),
 * không quên câu trả lời cũ thì trang đó không hỏi lại và menu quản lý không hiện.
 */
export function forgetAdmin() {
  askedFor = null;
}

/** Gọi khi bấm Đăng xuất: giao diện về trạng thái khách ngay, lần đổi trang sau hỏi lại server. */
export function markSignedOut() {
  askedFor = null;
  set(false);
}

export function useIsAdmin() {
  const [v, setV] = useState(admin);
  const pathname = usePathname();
  useEffect(() => {
    listeners.add(setV);
    setV(admin);
    return () => void listeners.delete(setV);
  }, []);
  useEffect(() => ask(pathname), [pathname]);
  return v;
}
