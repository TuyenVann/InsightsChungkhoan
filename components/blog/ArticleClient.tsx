"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useIsAdmin } from "./useIsAdmin";
import type { TocItem } from "@/modules/posts/post.text";

/** Mục lục bên trái, tô mục đang đọc. */
export function Toc({ items, title }: { items: TocItem[]; title: string }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav className="b-toc" aria-label={title}>
      <b>{title}</b>
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className={`${i.level === 3 ? "l3" : ""} ${active === i.id ? "on" : ""}`}>
          {i.text}
        </a>
      ))}
    </nav>
  );
}

type ShareText = { share: string; copy: string; copied: string; shareNative: string };

/** Chia sẻ: Facebook, sao chép link, và nút chia sẻ của điện thoại (gửi Zalo, Messenger...). */
export function ShareBar({ url, title, t }: { url: string; title: string; t: ShareText }) {
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator.share === "function"), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const facebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  // Trên điện thoại, link sharer bị app Facebook bắt mà hay mất bài đang chia sẻ, nên mở bảng chia sẻ của máy để chọn Facebook.
  const shareFacebook = (e: React.MouseEvent) => {
    if (!native || !matchMedia("(pointer: coarse)").matches) return;
    e.preventDefault();
    navigator.share({ url }).catch((err: Error) => {
      if (err.name !== "AbortError") location.href = facebook;
    });
  };
  return (
    <>
      <span className="hm">{t.share}</span>
      {native && (
        <button type="button" onClick={() => navigator.share({ title, url }).catch(() => undefined)}>
          <Icon name="share" size={18} />
          {t.shareNative}
        </button>
      )}
      <a href={facebook} onClick={shareFacebook} target="_blank" rel="noreferrer" style={{ fontWeight: 600, color: "#1877f2" }}>
        Facebook
      </a>
      <button type="button" onClick={copy} aria-live="polite">
        <Icon name="link" size={18} />
        <span className={copied ? undefined : "hm"}>{copied ? t.copied : t.copy}</span>
      </button>
    </>
  );
}

/** Đếm một lượt xem mỗi bài mỗi phiên trình duyệt (trang tĩnh nên đếm bằng request riêng). */
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    const body = JSON.stringify({ slug });
    if (!navigator.sendBeacon?.("/api/views", new Blob([body], { type: "application/json" })))
      fetch("/api/views", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => undefined);
  }, [slug]);
  return null;
}

/** Nút "Sửa bài" chỉ admin thấy. */
export function EditLink({ id, label }: { id: number; label: string }) {
  const admin = useIsAdmin();
  if (!admin) return null;
  return (
    <Link href={`/viet-bai/${id}`} className="b-btn line sm">
      <Icon name="pen" size={16} />
      {label}
    </Link>
  );
}
