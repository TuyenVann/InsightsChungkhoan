// Kiểu dữ liệu trang Khoảnh khắc. Không import zod để client component dùng được.

export const MOMENT_CATEGORIES = [
  { value: "chung-khoan", label: "Chứng khoán" },
  { value: "the-thao", label: "Thể thao / ALC" },
  { value: "cuoc-song", label: "Cuộc sống" },
] as const;

export type MomentCategory = (typeof MOMENT_CATEGORIES)[number]["value"];
export const CATEGORY_LABEL = Object.fromEntries(MOMENT_CATEGORIES.map((c) => [c.value, c.label])) as Record<MomentCategory, string>;

/** Một dòng trong bảng moments. `image_path` là đường dẫn trong kho ảnh, không phải URL. */
export type MomentRecord = {
  id: number;
  taken_on: string; // YYYY-MM-DD
  category: MomentCategory;
  caption: string;
  story: string | null;
  image_path: string;
  width: number;
  height: number;
  created_at: string;
};

/** Bản gửi xuống giao diện: thêm URL ảnh. */
export type Moment = MomentRecord & { url: string };

/** Chữ thay thế cho ảnh: chú thích, không có thì dùng nhóm + ngày. */
export const momentAlt = (m: Pick<MomentRecord, "caption" | "category" | "taken_on">) =>
  m.caption || `${CATEGORY_LABEL[m.category]} · ${m.taken_on.slice(8, 10)}/${m.taken_on.slice(5, 7)}/${m.taken_on.slice(0, 4)}`;

export type NewMoment = Omit<MomentRecord, "id" | "created_at">;
export type MomentPatch = Partial<Pick<MomentRecord, "taken_on" | "category" | "caption" | "story">>;
