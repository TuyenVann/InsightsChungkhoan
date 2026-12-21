// Ghép bản dịch lên nội dung tiếng Việt, theo mô tả trường của từng phần.
// Chỉ chữ được thay (text/textarea/strings không `shared`); link, ảnh, bật/tắt, thứ tự danh sách luôn theo bản tiếng Việt,
// nên sửa cấu trúc ở tab VI là bản EN đi theo. Thuần dữ liệu, không import zod: dùng được ở client.
import type { Field } from "./content.fields";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * `tr` là lớp dịch cùng hình dạng với `base` (thiếu chỗ nào thì giữ tiếng Việt chỗ đó).
 * `source` (tuỳ chọn) là bản tiếng Việt mà `tr` được dịch từ: chỉ thay khi `base` vẫn đúng bằng `source`,
 * để câu tiếng Việt đã sửa trong Admin không bị bản dịch mặc định (của câu cũ) đè lên.
 */
export function overlay(f: Field, base: unknown, tr: unknown, source?: unknown): unknown {
  if (tr === undefined || tr === null) return base;
  const guarded = source !== undefined;
  switch (f.type) {
    case "text":
    case "textarea":
      if (f.shared || typeof tr !== "string" || !tr.trim()) return base;
      return guarded && !same(base, source) ? base : tr;
    case "strings": {
      if (f.shared || !Array.isArray(tr) || !tr.some((s) => typeof s === "string" && s.trim())) return base;
      if (guarded && !same(base, source)) return base;
      // Dòng để trống thì lấy dòng tiếng Việt cùng vị trí.
      const vi = Array.isArray(base) ? base : [];
      return tr.map((s, i) => (typeof s === "string" && s.trim() ? s : vi[i])).filter((s) => typeof s === "string" && s);
    }
    case "list": {
      if (!Array.isArray(base) || !Array.isArray(tr)) return base;
      const src = Array.isArray(source) ? source : undefined;
      return base.map((item, i) => overlayFields(f.fields, item, tr[i], guarded ? (src?.[i] ?? null) : undefined));
    }
    case "group":
      return overlayFields(f.fields, base, tr, source);
    default:
      return base;
  }
}

function overlayFields(fields: Field[], base: unknown, tr: unknown, source: unknown): unknown {
  if (!isObj(base) || !isObj(tr)) return base;
  // source === null: mục mới không có trong bản gốc, nên bản dịch mặc định không áp vào.
  if (source === null) return base;
  const src = isObj(source) ? source : undefined;
  const out: Obj = { ...base };
  for (const f of fields) out[f.key] = overlay(f, base[f.key], tr[f.key], source === undefined ? undefined : (src?.[f.key] ?? null));
  return out;
}

/**
 * Giá trị cho tab EN của Admin: chỗ nào bản EN còn trùng tiếng Việt (chưa dịch) thì để trống, ô hiện câu tiếng Việt làm gợi ý.
 * Lưu ô trống nghĩa là "dùng tiếng Việt", nên sau này sửa câu tiếng Việt thì trang EN tự theo, không bị đóng băng bản cũ.
 */
export function blankUntranslated(f: Field, en: unknown, vi: unknown): unknown {
  switch (f.type) {
    case "text":
    case "textarea":
      return !f.shared && en === vi ? "" : en;
    case "strings":
      return !f.shared && same(en, vi) ? [] : en;
    case "list":
      return Array.isArray(en) ? en.map((item, i) => blankFields(f.fields, item, Array.isArray(vi) ? vi[i] : undefined)) : en;
    case "group":
      return blankFields(f.fields, en, vi);
    default:
      return en;
  }
}

function blankFields(fields: Field[], en: unknown, vi: unknown): unknown {
  if (!isObj(en)) return en;
  const v = isObj(vi) ? vi : {};
  return Object.fromEntries(Object.entries(en).map(([k, val]) => {
    const f = fields.find((x) => x.key === k);
    return [k, f ? blankUntranslated(f, val, v[k]) : val];
  }));
}
