export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export const statusLabel: Record<string, string> = {
  new: "Mới",
  contacted: "Đã liên hệ",
  done: "Đã mở TK / xong",
  spam: "Rác",
};

export const statusTone: Record<string, string> = {
  new: "bg-accent text-white",
  contacted: "bg-amber-200 text-amber-900",
  done: "bg-ink/10 text-ink",
  spam: "bg-red-100 text-red-800",
};

// Số điện thoại dạng 0912… → link Zalo
export const zaloLink = (phone: string) => `https://zalo.me/${phone.replace(/[^0-9]/g, "").replace(/^84/, "0")}`;
