"use client";
import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import Icon from "../Icon";
import { AUTHOR_HREF } from "../avatar";
import { uploadImage } from "../editor/editor-shared";
import { saveAuthor } from "@/lib/actions/authors";
import type { ActionResult } from "@/lib/actions/admin";
import { AUTHOR_NAME_MAX, type Author } from "@/modules/authors/author.types";

/** Đoạn văn cách nhau một dòng trống. */
const toText = (about: string[]) => about.join("\n\n");
const toParagraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const fieldsOf = (a: Author) => ({ name: a.name, cover: a.cover, cover_url: a.cover_url, intro: a.intro, about: toText(a.about), links: a.links });

/** Trang Sửa hồ sơ: tên hiển thị, ảnh bìa, giới thiệu, liên kết của trang tác giả. */
export default function ProfileForm({ initial }: { initial: Author }) {
  const [form, setForm] = useState(() => fieldsOf(initial));
  const [saved, setSaved] = useState(() => JSON.stringify(fieldsOf(initial)));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const file = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(form) !== saved;
  const patch = (p: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...p }));
    setResult(null);
  };
  const patchLink = (i: number, p: Partial<Author["links"][number]>) => patch({ links: form.links.map((l, j) => (j === i ? { ...l, ...p } : l)) });

  async function pickCover(f: File) {
    setUploading(true);
    try {
      const { path, url } = await uploadImage(f);
      patch({ cover: path, cover_url: url });
    } catch (e) {
      setResult({ ok: false, message: (e as Error).message });
    } finally {
      setUploading(false);
    }
  }

  const save = () =>
    start(async () => {
      try {
        const r = await saveAuthor({ name: form.name, cover: form.cover, intro: form.intro, about: toParagraphs(form.about), links: form.links });
        setResult(r);
        if (r.ok) {
          const next = fieldsOf(r.data as Author);
          setForm(next);
          setSaved(JSON.stringify(next));
        }
      } catch {
        setResult({ ok: false, message: "Lưu chưa được, thử lại nhé." });
      }
    });

  return (
    <form
      className="mg-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <label>
        <span className="lb">Tên hiển thị</span>
        <input required maxLength={AUTHOR_NAME_MAX} autoComplete="name" value={form.name} onChange={(e) => patch({ name: e.target.value })} />
        <span className="hint">Hiện trên mọi bài viết, trang cá nhân và ảnh chia sẻ.</span>
      </label>
      <div>
        <span className="lb">Ảnh bìa</span>
        <button type="button" className="cover" onClick={() => file.current?.click()} disabled={uploading} aria-label="Chọn ảnh bìa">
          {form.cover_url && !uploading ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.cover_url} alt="" />
          ) : (
            <span>
              <Icon name="image" size={24} />
              {uploading ? "Đang tải ảnh…" : "Bấm để chọn ảnh ngang"}
            </span>
          )}
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) pickCover(f);
        }} />
        {form.cover_url ? (
          <button type="button" className="link" onClick={() => patch({ cover: "", cover_url: null })}>
            Bỏ ảnh bìa
          </button>
        ) : (
          <p className="hint">Không bắt buộc. Chưa có ảnh thì trang bắt đầu từ ảnh đại diện.</p>
        )}
      </div>
      <label>
        <span className="lb">Giới thiệu ngắn</span>
        <textarea rows={2} maxLength={300} value={form.intro} onChange={(e) => patch({ intro: e.target.value })} />
        <span className="hint">Hiện ở cột phải trên máy tính.</span>
      </label>
      <label>
        <span className="lb">Giới thiệu</span>
        <textarea rows={8} maxLength={5000} value={form.about} onChange={(e) => patch({ about: e.target.value })} />
        <span className="hint">Hiện ở tab Giới thiệu. Để một dòng trống giữa hai đoạn.</span>
      </label>
      <fieldset>
        <legend className="lb">Liên kết</legend>
        {form.links.map((l, i) => (
          <div key={i} className="row">
            <input aria-label={`Tên liên kết ${i + 1}`} placeholder="Facebook" maxLength={60} value={l.label} onChange={(e) => patchLink(i, { label: e.target.value })} />
            <input aria-label={`Đường dẫn liên kết ${i + 1}`} placeholder="https://…" inputMode="url" value={l.url} onChange={(e) => patchLink(i, { url: e.target.value })} />
            <button type="button" className="b-iconbtn" aria-label={`Xoá liên kết ${l.label || i + 1}`} onClick={() => patch({ links: form.links.filter((_, j) => j !== i) })}>
              <Icon name="x" size={18} />
            </button>
          </div>
        ))}
        {form.links.length < 10 && (
          <button type="button" className="link" onClick={() => patch({ links: [...form.links, { label: "", url: "" }] })}>
            Thêm liên kết
          </button>
        )}
      </fieldset>
      <div className="mg-pills">
        <button type="submit" className="b-btn green" disabled={!dirty || pending || uploading}>
          {pending ? "Đang lưu…" : "Lưu hồ sơ"}
        </button>
        <Link href={AUTHOR_HREF} target="_blank" className="b-btn line">
          Xem trang cá nhân
        </Link>
        <p role="status" className={result && !result.ok ? "bad" : "b-mute"}>
          {result ? result.message : dirty ? "Có thay đổi chưa lưu" : ""}
        </p>
      </div>
    </form>
  );
}
