"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import { uploadImage, type EditorMeta } from "./editor-shared";
import { publishPost, type SavedPost } from "@/lib/actions/posts";
import { POST_CATEGORIES, normalizeSymbol, type PostCategory } from "@/modules/posts/post.types";

type Props = {
  id: number;
  author: string;
  meta: EditorMeta;
  saved: SavedPost | null;
  onChange: (patch: Partial<EditorMeta>) => void;
  save: () => Promise<SavedPost | null>;
  onClose: () => void;
  onPublished: (s: SavedPost) => void;
};

/** "YYYY-MM-DDTHH:mm" theo giờ máy, cho ô chọn giờ. */
function localInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Ô nhập nhiều giá trị (mã, tag): Enter hoặc dấu phẩy để thêm, ⌫ để xoá cái cuối. */
function ChipInput({ values, onChange, max, placeholder, tick, normalize }: { values: string[]; onChange: (v: string[]) => void; max: number; placeholder: string; tick?: boolean; normalize: (s: string) => string }) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const v = normalize(raw);
    if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase()) && values.length < max) onChange([...values, v]);
    setText("");
  };
  return (
    <div className="box">
      {values.map((v) => (
        <span key={v} className={tick ? "b-tick" : "x"}>
          {v}
          <button type="button" aria-label={`Bỏ ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} style={{ marginLeft: 4 }}>
            ×
          </button>
        </span>
      ))}
      {values.length < max && (
        <input
          value={text}
          placeholder={placeholder}
          onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value.slice(0, -1)) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
            } else if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1));
          }}
          onBlur={() => text && add(text)}
        />
      )}
    </div>
  );
}

/** Hộp đăng bài (toàn màn hình): ảnh bìa, tiêu đề/mô tả hiển thị, danh mục, mã, tag, tóm tắt nhanh, đăng ngay hoặc hẹn giờ, ghim. */
export default function PublishDialog({ id, author, meta, saved, onChange, save, onClose, onPublished }: Props) {
  const published = saved?.status === "published";
  const scheduledAt = saved?.published_at && Date.parse(saved.published_at) > Date.now() ? new Date(saved.published_at) : null;
  const [when, setWhen] = useState<"now" | "later">(scheduledAt ? "later" : "now");
  const [at, setAt] = useState(() => localInput(scheduledAt ?? new Date(Date.now() + 60 * 60 * 1000)));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function pickCover(file: File) {
    setUploading(true);
    setError(null);
    try {
      const { path, url } = await uploadImage(file);
      onChange({ cover_path: path, cover_url: url });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    setPending(true);
    setError(null);
    try {
      const s = await save();
      if (!s) throw new Error("Lưu bài chưa được, thử lại nhé.");
      let publishAt: string | null = null;
      if (when === "later") {
        const d = new Date(at);
        if (Number.isNaN(d.getTime()) || d.getTime() < Date.now()) throw new Error("Chọn thời gian hẹn đăng trong tương lai.");
        publishAt = d.toISOString();
      }
      const r = await publishPost(id, publishAt);
      if (!r.ok) throw new Error(r.message);
      onPublished(r.data as SavedPost);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="pub" role="dialog" aria-modal="true" aria-label="Đăng bài">
      <div className="in">
        <div className="flex justify-end">
          <button type="button" className="b-iconbtn" onClick={onClose} aria-label="Đóng">
            <Icon name="x" size={26} />
          </button>
        </div>
        <div className="grid2">
          <div>
            <h5>Xem trước</h5>
            <button type="button" className="cover" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {meta.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={meta.cover_url} alt="Ảnh bìa" />
              ) : (
                <>
                  <Icon name="image" size={28} />
                  {uploading ? "Đang tải ảnh…" : "Ảnh bìa: bấm để chọn. Ảnh được nén WebP trước khi tải lên."}
                </>
              )}
            </button>
            {meta.cover_url && (
              <button type="button" className="hint" onClick={() => onChange({ cover_path: null, cover_url: null })} style={{ textDecoration: "underline" }}>
                Bỏ ảnh bìa
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && pickCover(e.target.files[0])} />
            <textarea className="f t" rows={2} value={meta.title} maxLength={200} onChange={(e) => onChange({ title: e.target.value })} aria-label="Tiêu đề" />
            <textarea className="f d" rows={2} value={meta.subtitle} maxLength={400} placeholder="Mô tả ngắn…" onChange={(e) => onChange({ subtitle: e.target.value })} aria-label="Mô tả" />
            <p className="hint">Tiêu đề và mô tả hiện ở trang chủ, ở Google và khi chia sẻ lên Zalo, Facebook. Không có ảnh bìa thì ảnh chia sẻ tự tạo từ tiêu đề.</p>
            <label className="lb" htmlFor="pub-slug">
              Đường dẫn bài
            </label>
            <div className="box">
              <span className="b-mute">/bai-viet/</span>
              <input id="pub-slug" value={meta.slug} onChange={(e) => onChange({ slug: e.target.value })} placeholder="tu-tao-tu-tieu-de" />
            </div>
            {published && <p className="hint">Bài đã đăng: đổi đường dẫn thì link cũ sẽ không mở được nữa.</p>}
          </div>
          <div>
            <div style={{ fontSize: 15, marginBottom: 4 }}>
              Đăng bởi <b>{author}</b>
            </div>
            <label className="lb" htmlFor="pub-cat">
              Danh mục
            </label>
            <div className="box">
              <select id="pub-cat" value={meta.category} onChange={(e) => onChange({ category: e.target.value as PostCategory })}>
                {POST_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <span className="lb">Mã cổ phiếu (tối đa 5)</span>
            <ChipInput values={meta.symbols} onChange={(symbols) => onChange({ symbols })} max={5} tick placeholder="Thêm mã… (Enter)" normalize={normalizeSymbol} />
            <span className="lb">Tag (tối đa 8)</span>
            <ChipInput values={meta.tags} onChange={(tags) => onChange({ tags })} max={8} placeholder="Thêm tag… (Enter)" normalize={(s) => s.trim().replace(/\s+/g, " ").slice(0, 40)} />
            <label className="lb" htmlFor="pub-sum">
              Tóm tắt nhanh (tuỳ chọn, mỗi dòng “Nhãn: nội dung”)
            </label>
            <div className="box">
              <textarea
                id="pub-sum"
                rows={4}
                value={meta.summary}
                maxLength={2000}
                onChange={(e) => onChange({ summary: e.target.value })}
                placeholder={"Luận điểm: Giá thép phục hồi, biên lợi nhuận cải thiện\nVùng theo dõi: ...\nRủi ro: ..."}
                style={{ resize: "vertical" }}
              />
            </div>
            <span className="lb">Thời gian đăng</span>
            <div className="radio">
              <label>
                <input type="radio" name="when" checked={when === "now"} onChange={() => setWhen("now")} />
                {published && !scheduledAt ? "Giữ ngày đăng" : "Đăng ngay"}
              </label>
              <label>
                <input type="radio" name="when" checked={when === "later"} onChange={() => setWhen("later")} />
                Hẹn giờ
              </label>
              {when === "later" && <input type="datetime-local" className="dt" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Thời gian đăng" />}
            </div>
            <span className="lb">Tuỳ chọn</span>
            <div className="radio">
              <label>
                <input type="checkbox" checked={meta.featured} onChange={(e) => onChange({ featured: e.target.checked })} />
                Ghim vào Tuyển chọn
              </label>
            </div>
            {error && (
              <p className="err" role="alert">
                {error}
              </p>
            )}
            <div style={{ marginTop: 30, display: "flex", gap: 14, alignItems: "center" }}>
              <button type="button" className="b-btn green" onClick={submit} disabled={pending || uploading || !meta.title.trim()}>
                {pending ? "Đang đăng…" : when === "later" ? "Hẹn giờ đăng" : published ? "Cập nhật bài" : "Đăng ngay"}
              </button>
              <button type="button" className="b-btn plain" onClick={onClose}>
                {published ? "Đóng" : "Lưu nháp"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
