"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "../Icon";
import StoryMenu from "../StoryMenu";
import TabInk from "../TabInk";
import { MANAGE_TABS, type ManageRow, type ManageTab } from "./manage.types";
import { slugify } from "@/modules/posts/post.types";

/** Ít bài thì nhìn là thấy, chưa cần ô tìm. */
const SEARCH_FROM = 10;

/** Giữ tab trên thanh địa chỉ để tải lại trang không mất, không gọi lại server. */
function rememberTab(tab: ManageTab) {
  const url = new URL(window.location.href);
  url.searchParams.set("tab", tab);
  window.history.replaceState(null, "", url);
}

/** Danh sách đã tải sẵn nên đổi tab và tìm ngay trong trình duyệt. Tìm không phân biệt dấu: "thep" ra "thép". */
export default function StoryList({ rows, initialTab }: { rows: ManageRow[]; initialTab: ManageTab }) {
  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState("");
  const q = slugify(query);
  const matched = q ? rows.filter((r) => slugify(`${r.title} ${r.symbols.join(" ")}`).includes(q)) : rows;
  const shown = matched.filter((r) => r.state === tab);
  const current = MANAGE_TABS.find((t) => t.key === tab)!;

  return (
    <>
      <div className="b-tabs mg-tabs" role="group" aria-label="Trạng thái bài">
        {MANAGE_TABS.map((t) => {
          const n = matched.filter((r) => r.state === t.key).length;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={t.key === tab}
              onClick={() => {
                setTab(t.key);
                rememberTab(t.key);
              }}
            >
              {t.label}
              {n > 0 && <span>{n}</span>}
            </button>
          );
        })}
        <TabInk group="manage" active={tab} />
      </div>
      {rows.length > SEARCH_FROM && (
        <label className="mg-find">
          <Icon name="search" size={16} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên bài hoặc mã" aria-label="Tìm tên bài hoặc mã" />
        </label>
      )}
      {shown.length === 0 ? (
        <div className="b-empty">
          <b>{q ? "Không có bài nào khớp" : current.empty}</b>
        </div>
      ) : (
        <ul className="mg-list">
          {shown.map((r) => (
            <li key={r.id}>
              <div className="txt">
                <Link href={`/viet-bai/${r.id}`} className="mg-title">
                  {r.title}
                </Link>
                <p className="mg-sub">{r.meta}</p>
              </div>
              {r.cover && (
                <Link href={`/viet-bai/${r.id}`} className="mg-thumb" tabIndex={-1} aria-hidden="true">
                  <Image src={r.cover} alt="" fill sizes="80px" />
                </Link>
              )}
              <StoryMenu id={r.id} slug={r.slug} live={r.state === "da-dang"} published={r.state !== "nhap"} featured={r.featured} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
