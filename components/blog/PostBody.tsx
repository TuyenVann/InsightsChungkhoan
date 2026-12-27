import { createElement, type ReactNode } from "react";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { postExtensions } from "@/modules/posts/post.extensions";
import { headingIdFactory } from "@/modules/posts/post.text";
import type { PostDoc } from "@/modules/posts/post.types";

/**
 * Dựng nội dung bài (JSON Tiptap) thành React ở server: không chèn HTML thô, không gửi Tiptap xuống trình duyệt.
 * Tiêu đề có id để mục lục nhảy tới; ảnh có chú thích (title) thì bọc trong <figure>;
 * bảng bọc trong khung cuộn ngang để bảng nhiều cột không làm tràn trang trên điện thoại.
 */
export default function PostBody({ doc }: { doc: PostDoc }) {
  const idFor = headingIdFactory();
  return (
    <div className="b-prose">
      {renderToReactElement({
        content: doc,
        extensions: postExtensions,
        options: {
          nodeMapping: {
            heading: ({ node, children }) =>
              createElement(node.attrs.level === 3 ? "h3" : "h2", { id: idFor(node.textContent.trim()) }, children as ReactNode),
            table: ({ children }) => (
              <div className="b-table">
                <table>
                  <tbody>{children as ReactNode}</tbody>
                </table>
              </div>
            ),
            image: ({ node }) => {
              const { src, alt, title } = node.attrs as { src?: string; alt?: string; title?: string };
              if (!src || !/^(https?:\/\/|\/)/.test(src)) return null;
              // eslint-disable-next-line @next/next/no-img-element
              const img = <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />;
              return title ? (
                <figure>
                  {img}
                  <figcaption>{title}</figcaption>
                </figure>
              ) : (
                img
              );
            },
          },
          unhandledNode: () => null,
        },
      })}
    </div>
  );
}
