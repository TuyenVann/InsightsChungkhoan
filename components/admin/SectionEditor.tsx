"use client";
import { useId, useState, useTransition } from "react";
import type { Field } from "@/modules/content/content.fields";
import type { Section } from "@/modules/content/content.sections";
import { emptyValue } from "@/modules/content/content.fields";
import { saveSection, resetSection, type ActionResult } from "@/lib/actions/admin";

type Obj = Record<string, unknown>;

export default function SectionEditor({
  section,
  initial,
  edited,
}: {
  section: Omit<Section, "defaults">;
  initial: unknown;
  edited: boolean;
}) {
  const [value, setValueRaw] = useState<unknown>(initial);
  const setValue = (v: unknown) => {
    setValueRaw(v);
    setResult((r) => (r && !r.ok ? null : r)); // sửa tiếp thì ẩn lỗi cũ
  };
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(value) !== saved;

  function save() {
    start(async () => {
      const r = await saveSection(section.key, value);
      setResult(r);
      if (r.ok) {
        // Máy chủ có thể chuẩn hoá dữ liệu (ví dụ thêm https://), nên lấy lại bản đã lưu.
        const next = r.data ?? value;
        setValue(next);
        setSaved(JSON.stringify(next));
      }
    });
  }

  function reset() {
    if (!confirmReset) return setConfirmReset(true);
    start(async () => {
      const r = await resetSection(section.key);
      setResult(r);
      setConfirmReset(false);
      if (r.ok) {
        // Tải lại để lấy nội dung mặc định từ máy chủ.
        window.location.reload();
      }
    });
  }

  return (
    <div className="mt-8">
      {section.root.type === "group" ? (
        <div className="a-card grid gap-5 p-5 sm:p-6">
          <Fields fields={section.root.fields} value={value as Obj} onChange={setValue} />
        </div>
      ) : (
        <ListInput field={section.root} value={value as Obj[]} onChange={setValue} topLevel />
      )}

      <div className="sticky bottom-0 z-20 -mx-5 mt-8 border-t border-ink/10 bg-bg/95 backdrop-blur md:-mx-10">
        <div className="flex flex-wrap items-center gap-3 px-5 py-3 md:px-10">
          <button type="button" className="a-btn a-btn-primary" onClick={save} disabled={pending || !dirty}>
            {pending ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
          {edited && (
            <button type="button" className="a-btn" onClick={reset} disabled={pending} onBlur={() => setConfirmReset(false)}>
              {confirmReset ? "Bấm lần nữa để khôi phục" : "Khôi phục mặc định"}
            </button>
          )}
          <p
            role="status"
            className={`text-sm ${result && !result.ok ? "text-red-600 dark:text-red-400" : "text-muted"}`}
          >
            {result && !result.ok ? result.message : dirty ? "Có thay đổi chưa lưu" : result?.message}
          </p>
        </div>
      </div>
    </div>
  );
}

function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <>
      {fields.map((f) => (
        <FieldInput key={f.key} field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
      ))}
    </>
  );
}

function FieldInput({ field: f, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  switch (f.type) {
    case "text":
    case "url":
      return (
        <Wrap label={f.label} help={f.help} id={id}>
          <input
            id={id}
            className="a-input"
            type={f.type === "url" ? "url" : "text"}
            placeholder={f.type === "url" ? "https://…" : undefined}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
          />
        </Wrap>
      );
    case "textarea":
      return (
        <Wrap label={f.label} help={f.help} id={id}>
          <textarea id={id} className="a-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
        </Wrap>
      );
    case "bool":
      return (
        <label className="flex items-center gap-3 text-sm font-semibold text-ink">
          <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          {f.label}
        </label>
      );
    case "select":
      return (
        <Wrap label={f.label} help={f.help} id={id}>
          <select id={id} className="a-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Wrap>
      );
    case "strings":
      return <StringsInput field={f} value={(value as string[]) ?? []} onChange={onChange} />;
    case "list":
      return <ListInput field={f} value={(value as Obj[]) ?? []} onChange={onChange} />;
    case "group":
      return (
        <fieldset className="grid gap-4 rounded-xl border border-ink/10 p-4">
          <legend className="a-label px-1">{f.label}</legend>
          <Fields fields={f.fields} value={(value as Obj) ?? {}} onChange={onChange} />
        </fieldset>
      );
  }
}

function Wrap({ label, help, id, children }: { label: string; help?: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="a-label">
        {label}
      </label>
      {children}
      {help && <p className="a-help">{help}</p>}
    </div>
  );
}

function move<T>(arr: T[], i: number, d: number) {
  const next = [...arr];
  const [x] = next.splice(i, 1);
  next.splice(i + d, 0, x);
  return next;
}

function RowTools({ i, n, onMove, onRemove, label }: { i: number; n: number; onMove: (d: number) => void; onRemove: () => void; label: string }) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className="a-icon" onClick={() => onMove(-1)} disabled={i === 0} aria-label={`Đưa ${label} lên`}>
        ↑
      </button>
      <button type="button" className="a-icon" onClick={() => onMove(1)} disabled={i === n - 1} aria-label={`Đưa ${label} xuống`}>
        ↓
      </button>
      <button type="button" className="a-icon hover:!text-red-600" onClick={onRemove} aria-label={`Xoá ${label}`}>
        ✕
      </button>
    </div>
  );
}

function StringsInput({ field: f, value, onChange }: { field: Extract<Field, { type: "strings" }>; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div>
      <p className="a-label">{f.label}</p>
      <div className="grid gap-2">
        {value.map((s, i) => (
          <div key={i} className="flex items-start gap-1">
            {f.multiline ? (
              <textarea className="a-input min-h-[120px]" value={s} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <input className="a-input" value={s} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
            )}
            <RowTools
              i={i}
              n={value.length}
              label="dòng này"
              onMove={(d) => onChange(move(value, i, d))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </div>
      <button type="button" className="a-btn a-btn-sm mt-3" onClick={() => onChange([...value, ""])}>
        + Thêm {f.multiline ? "đoạn" : "dòng"}
      </button>
      {f.help && <p className="a-help">{f.help}</p>}
    </div>
  );
}

function ListInput({
  field: f,
  value,
  onChange,
  topLevel,
}: {
  field: Extract<Field, { type: "list" }>;
  value: Obj[];
  onChange: (v: Obj[]) => void;
  topLevel?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(topLevel ? 0 : null);
  const add = () => {
    const item = Object.fromEntries(f.fields.map((x) => [x.key, emptyValue(x)]));
    onChange([...value, item]);
    setOpen(value.length);
  };
  const titleOf = (item: Obj, i: number) => String((f.titleKey && item[f.titleKey]) || `${f.itemLabel} ${i + 1}`);

  return (
    <div>
      {!topLevel && <p className="a-label">{f.label}</p>}
      <div className={`grid ${topLevel ? "gap-3" : "gap-2"}`}>
        {value.length === 0 && <p className="text-sm text-muted">Chưa có {f.itemLabel} nào.</p>}
        {value.map((item, i) => (
          <div key={i} className={topLevel ? "a-card" : "rounded-xl border border-ink/10"}>
            <div className="flex items-center gap-2 pl-4 pr-2">
              <button
                type="button"
                className="flex-1 truncate py-3 text-left font-semibold text-ink"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <span className="mr-2 inline-block w-3 text-muted">{open === i ? "▾" : "▸"}</span>
                {titleOf(item, i)}
              </button>
              <RowTools
                i={i}
                n={value.length}
                label={titleOf(item, i)}
                onMove={(d) => {
                  onChange(move(value, i, d));
                  if (open === i) setOpen(i + d);
                }}
                onRemove={() => {
                  onChange(value.filter((_, j) => j !== i));
                  setOpen(null);
                }}
              />
            </div>
            {open === i && (
              <div className="grid gap-4 border-t border-ink/10 p-4">
                <Fields fields={f.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
            )}
          </div>
        ))}
      </div>
      <button type="button" className="a-btn a-btn-sm mt-3" onClick={add}>
        + Thêm {f.itemLabel}
      </button>
      {f.help && <p className="a-help">{f.help}</p>}
    </div>
  );
}
