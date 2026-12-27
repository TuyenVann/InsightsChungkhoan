// Kiểu dùng chung giữa server (dựng dòng) và danh sách ở trình duyệt.

export type ManageTab = "nhap" | "hen-gio" | "da-dang";
export const MANAGE_TABS: { key: ManageTab; label: string; empty: string }[] = [
  { key: "nhap", label: "Bản nháp", empty: "Chưa có bản nháp nào" },
  { key: "hen-gio", label: "Hẹn giờ", empty: "Chưa có bài nào hẹn giờ" },
  { key: "da-dang", label: "Đã đăng", empty: "Chưa đăng bài nào" },
];
export const isManageTab = (v: unknown): v is ManageTab => MANAGE_TABS.some((t) => t.key === v);

/** Một dòng trong danh sách. `meta` đã định dạng ở server để hai bên hiện giống nhau. */
export type ManageRow = {
  id: number;
  slug: string;
  title: string;
  cover: string | null;
  state: ManageTab;
  symbols: string[];
  featured: boolean;
  meta: string;
};
