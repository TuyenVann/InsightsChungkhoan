// Tiêu đề phần kiểu Luique (chữ in hoa + dòng viết tay) và chữ mờ khổng lồ phía sau.
export function Title({ title, small, hand }: { title: string; small: string; hand: string }) {
  return (
    <div className="reveal mb-14">
      <h2 className="m-title">{title}</h2>
      <p className="m-sub">
        <small>{small}</small>
        <span>{hand}</span>
      </p>
    </div>
  );
}

export const Ghost = ({ text }: { text: string }) => (
  <span className="ghost" aria-hidden="true">
    {text}
  </span>
);

/** Link ra ngoài thì mở tab mới. */
export const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

/** Đường dẫn ảnh nhập trong Admin: "images/a.webp" → "/images/a.webp"; link http(s) giữ nguyên. */
export const assetUrl = (src: string) => (/^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `/${src}`);
