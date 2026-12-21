export const SIGNUP_STATUSES = ["new", "contacted", "done", "spam"] as const;
export type SignupStatus = (typeof SIGNUP_STATUSES)[number];

export const INTERESTS = ["Thành viên", "Khách hàng", "Khách hàng VIP", "Hợp tác lập trình"] as const;
export type Interest = (typeof INTERESTS)[number];

export type Signup = {
  id: number;
  created_at: string;
  name: string;
  /** Khách nhập một ô "Email / SĐT": có ít nhất một trong hai. */
  phone: string | null;
  email?: string | null;
  interest: string;
  note: string | null;
  status: SignupStatus;
  admin_note: string | null;
};

export type NewSignup = Pick<Signup, "name" | "phone" | "email" | "interest" | "note">;
export type SignupPatch = Partial<Pick<Signup, "status" | "admin_note">>;
export type SignupFilter = { status?: SignupStatus; q?: string };

/** Số liệu cho Tổng quan và bộ lọc, tính bằng truy vấn đếm, không tải cả danh sách. */
export type SignupStats = { total: number; lastWeek: number; byStatus: Record<SignupStatus, number> };
