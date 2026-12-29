"use client";
import { useLayoutEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { unreadFirst } from "@/modules/feed/feed.ranking";
import { readingHistory } from "@/modules/feed/reading-history";

export type RelatedCard = { id: number; href: string; title: string; meta: string; cover: string | null };

/** Bài liên quan cuối bài: server gửi dư vài bài, trình duyệt chọn bài chưa đọc trước. */
export default function RelatedPosts({ posts, show }: { posts: RelatedCard[]; show: number }) {
  const [order, setOrder] = useState(posts);
  useLayoutEffect(() => setOrder(unreadFirst(posts, readingHistory.list())), [posts]);
  return (
    <div className="b-rg">
      {order.slice(0, show).map((p) => (
        <Link key={p.id} href={p.href}>
          {p.cover && (
            <div className="th">
              <Image src={p.cover} alt="" fill sizes="(max-width: 800px) 100vw, 330px" />
            </div>
          )}
          <div className="m">{p.meta}</div>
          <h4>{p.title}</h4>
        </Link>
      ))}
    </div>
  );
}
