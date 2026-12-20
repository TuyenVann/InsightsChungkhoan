"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { addMoment, deleteMoment, editMoment } from "@/lib/actions/admin";
import { compressImage, fileDate } from "@/lib/client/compress-image";
import { CATEGORY_LABEL, MOMENT_CATEGORIES, momentAlt, type Moment, type MomentCategory } from "@/modules/moments/moment.types";

type Draft = { key: string; file: File; preview: string; taken_on: string; category: MomentCategory; caption: string; story: string; status: "idle" | "busy" | "error"; error?: string };

const kb = (n: number) => `${Math.round(n / 1024)} KB`;

/** Quản lý Khoảnh khắc: chọn nhiều ảnh → điền chú thích → tải lên (nén WebP ở trình duyệt). Danh sách bên dưới sửa/xoá tại chỗ. */
export default function MomentsManager({ moments }: { moments: Moment[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [category, setCategory] = useState<MomentCategory>("cuoc-song");
  const [note, setNote] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // Giải phóng URL xem trước khi bỏ khỏi hàng chờ.
  const previews = useRef(new Set<string>());
  useEffect(() => () => previews.current.forEach(URL.revokeObjectURL), []);

  function pick(files: FileList | null) {
    if (!files) return;
    const next = [...files]
      .filter((f) => f.type.startsWith("image/"))
      .map((file): Draft => {
        const preview = URL.createObjectURL(file);
        previews.current.add(preview);
        return { key: `${file.name}-${file.lastModified}-${Math.random()}`, file, preview, taken_on: fileDate(file), category, caption: "", story: "", status: "idle" };
      });
    setDrafts((d) => [...d, ...next]);
    if (input.current) input.current.value = "";
  }

  const patch = (key: string, p: Partial<Draft>) => setDrafts((ds) => ds.map((d) => (d.key === key ? { ...d, ...p } : d)));
  const drop = (key: string) =>
    setDrafts((ds) => {
      const d = ds.find((x) => x.key === key);
      if (d) URL.revokeObjectURL(d.preview), previews.current.delete(d.preview);
      return ds.filter((x) => x.key !== key);
    });

  async function upload(d: Draft): Promise<boolean> {
    patch(d.key, { status: "busy", error: undefined });
    try {
      const img = await compressImage(d.file);
      const form = new FormData();
      form.set("file", img.blob, "anh");
      form.set("width", String(img.width));
      form.set("height", String(img.height));
      for (const k of ["taken_on", "category", "caption", "story"] as const) form.set(k, d[k]);
      const r = await addMoment(form);
      if (!r.ok) {
        patch(d.key, { status: "error", error: r.message });
        return false;
      }
      setNote(`Đã thêm ${d.caption ? `“${d.caption}”` : "ảnh"} (${kb(img.blob.size)}, gốc ${kb(d.file.size)}).`);
      drop(d.key);
      return true;
    } catch (e) {
      patch(d.key, { status: "error", error: (e as Error).message });
      return false;
    }
  }

  async function uploadAll() {
    // Tuần tự: tránh nghẽn mạng điện thoại và giữ thứ tự.
    for (const d of drafts) if (d.status !== "busy") await upload(d);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <section className="a-card p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="a-label" htmlFor="pick">Thêm ảnh</label>
            <input ref={input} id="pick" type="file" accept="image/*" multiple onChange={(e) => pick(e.target.files)} className="block text-sm" />
            <p className="a-help">Chọn được nhiều ảnh. Ảnh tự nén sang WebP (cạnh dài 2000px) trước khi tải lên.</p>
          </div>
          <div>
            <label className="a-label" htmlFor="cat">Nhóm mặc định</label>
            <select id="cat" className="a-input" value={category} onChange={(e) => setCategory(e.target.value as MomentCategory)}>
              {MOMENT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        {drafts.length > 0 && (
          <>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {drafts.map((d) => (
                <li key={d.key} className="flex gap-4 rounded-xl border border-ink/10 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước từ máy, chưa có URL thật */}
                  <img src={d.preview} alt="" className="h-28 w-28 shrink-0 rounded-lg object-cover" />
                  <div className="grid flex-1 gap-2">
                    <input className="a-input" placeholder="Chú thích ngắn (không bắt buộc)" value={d.caption} maxLength={200} onChange={(e) => patch(d.key, { caption: e.target.value })} />
                    <div className="flex gap-2">
                      <input type="date" className="a-input" value={d.taken_on} onChange={(e) => patch(d.key, { taken_on: e.target.value })} />
                      <select className="a-input" value={d.category} onChange={(e) => patch(d.key, { category: e.target.value as MomentCategory })}>
                        {MOMENT_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                    <textarea className="a-input min-h-16 py-2" placeholder="Câu chuyện (không bắt buộc)" value={d.story} maxLength={3000} onChange={(e) => patch(d.key, { story: e.target.value })} />
                    {d.error && <p className="text-sm text-red-600">{d.error}</p>}
                    <div className="flex gap-2">
                      <button type="button" className="a-btn a-btn-sm a-btn-primary" disabled={d.status === "busy"} onClick={async () => (await upload(d)) && router.refresh()}>
                        {d.status === "busy" ? "Đang tải…" : "Tải lên"}
                      </button>
                      <button type="button" className="a-btn a-btn-sm" disabled={d.status === "busy"} onClick={() => drop(d.key)}>Bỏ</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {drafts.length > 1 && (
              <button type="button" className="a-btn a-btn-primary mt-4" disabled={drafts.some((d) => d.status === "busy")} onClick={uploadAll}>
                Tải lên tất cả ({drafts.length})
              </button>
            )}
          </>
        )}
        {note && <p className="mt-4 text-sm text-accent">{note}</p>}
      </section>

      <section>
        <h2 className="font-bold text-ink">Đã đăng ({moments.length})</h2>
        {moments.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Chưa có ảnh nào. Trang Khoảnh khắc đang hiện “Sắp có ảnh”.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {moments.map((m) => (
              <MomentCard key={m.id} m={m} onChanged={() => router.refresh()} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const fmtDate = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

/** Thẻ ảnh đã đăng: mặc định chỉ xem, bấm "Sửa" mới mở form chỉnh sửa. */
function MomentCard({ m, onChanged }: { m: Moment; onChanged: () => void }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState(false);

  return (
    <li className="a-card overflow-hidden">
      <div className="relative aspect-square bg-ink/5">
        <Image src={m.url} alt={momentAlt(m)} fill sizes="(max-width: 640px) 50vw, 220px" className="object-cover" />
      </div>
      {!editing ? (
        <div className="flex items-start gap-1 p-2.5">
          <div className="min-w-0 flex-1">
            <p className={`truncate text-sm font-semibold ${m.caption ? "text-ink" : "italic text-muted"}`}>{m.caption || "Không có chú thích"}</p>
            <p className="truncate text-[11px] text-muted">
              {fmtDate(m.taken_on)} · {CATEGORY_LABEL[m.category]}
              {m.story ? " · có câu chuyện" : ""}
            </p>
            {msg && <p className={`mt-1 text-xs ${msg.ok ? "text-accent" : "text-red-600"}`}>{msg.text}</p>}
          </div>
          <button type="button" className="a-icon shrink-0" aria-label="Sửa ảnh" title="Sửa" onClick={() => (setEditing(true), setMsg(null))}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.8" />
              <circle cx="12" cy="12" r="1.8" />
              <circle cx="19" cy="12" r="1.8" />
            </svg>
          </button>
        </div>
      ) : (
        <form
          className="grid gap-2 p-2.5 text-sm"
          action={(form) =>
            start(async () => {
              const r = await editMoment(m.id, form);
              setMsg({ ok: r.ok, text: r.message });
              if (r.ok) {
                setEditing(false);
                onChanged();
              }
            })
          }
          onChange={() => setMsg(null)}
        >
          <input name="caption" className="a-input" defaultValue={m.caption} maxLength={200} placeholder="Chú thích ngắn (không bắt buộc)" />
          <input name="taken_on" type="date" className="a-input" defaultValue={m.taken_on} required />
          <select name="category" className="a-input" defaultValue={m.category}>
            {MOMENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <textarea name="story" className="a-input min-h-16 py-2" defaultValue={m.story ?? ""} placeholder="Câu chuyện (không bắt buộc)" maxLength={3000} />
          {msg && !msg.ok && <p className="text-sm text-red-600">{msg.text}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button className="a-btn a-btn-sm a-btn-primary" disabled={pending}>{pending ? "Đang lưu…" : "Lưu"}</button>
            <button type="button" className="a-btn a-btn-sm" disabled={pending} onClick={() => (setEditing(false), setConfirm(false))}>
              Huỷ
            </button>
            {confirm ? (
              <button
                type="button"
                className="a-btn a-btn-sm ml-auto !border-red-500 !text-red-600"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await deleteMoment(m.id);
                    if (r.ok) onChanged();
                    else setMsg({ ok: false, text: r.message });
                  })
                }
              >
                Xoá hẳn?
              </button>
            ) : (
              <button type="button" className="a-btn a-btn-sm ml-auto" onClick={() => setConfirm(true)}>
                Xoá
              </button>
            )}
          </div>
        </form>
      )}
    </li>
  );
}
