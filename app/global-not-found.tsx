import type { Metadata } from "next";
import RootDocument from "@/components/RootDocument";

export const metadata: Metadata = { title: "404 · Không tìm thấy trang | Page not found" };

// Trang 404 chung cho hai ngôn ngữ (app có hai root layout nên Next cần file này). Dùng lại khung <html>, font, giao diện sáng/tối.
export default function GlobalNotFound() {
  return (
    <RootDocument lang="vi">
      <main className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p className="hand text-[64px] font-bold leading-none text-accent">404</p>
          <h1 className="mt-4 text-[24px] font-bold uppercase text-ink">Không tìm thấy trang</h1>
          <p className="mt-2 text-muted" lang="en">
            Page not found
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/" className="btn">
              Về trang chủ
            </a>
            <a href="/en" className="btn btn-accent" lang="en">
              English
            </a>
          </div>
        </div>
      </main>
    </RootDocument>
  );
}
