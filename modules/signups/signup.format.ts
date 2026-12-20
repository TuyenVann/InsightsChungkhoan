import type { SignupStatus } from "./signup.types";

const timeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
/** Tạo Intl.DateTimeFormat một lần rồi dùng lại; toLocaleString tạo mới ở mỗi lần gọi. */
export const fmtTime = (iso: string) => timeFormat.format(new Date(iso));

export const STATUS_LABEL: Record<SignupStatus, string> = {
  new: "Mới",
  contacted: "Đã liên hệ",
  done: "Đã mở TK / xong",
  spam: "Rác",
};

export const STATUS_TONE: Record<SignupStatus, string> = {
  new: "bg-accent text-white",
  contacted: "bg-amber-200 text-amber-900",
  done: "bg-ink/10 text-ink",
  spam: "bg-red-100 text-red-800",
};

/** Số điện thoại → link chat Zalo (84xxx đổi về 0xxx). */
export const zaloLink = (phone: string) => `https://zalo.me/${phone.replace(/\D/g, "").replace(/^84/, "0")}`;
