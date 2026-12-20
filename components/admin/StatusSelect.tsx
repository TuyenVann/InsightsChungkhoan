"use client";
import { useTransition } from "react";
import { editSignup } from "@/lib/actions/admin";
import { statusLabel } from "@/lib/format";

// Đổi trạng thái là lưu ngay, không cần bấm nút.
export default function StatusSelect({ id, status, tone }: { id: number; status: string; tone: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Trạng thái"
      defaultValue={status}
      disabled={pending}
      className={`a-pill h-8 cursor-pointer border-0 pr-2 ${tone}`}
      onChange={(e) => {
        const fd = new FormData();
        fd.set("id", String(id));
        fd.set("status", e.target.value);
        start(() => editSignup(fd));
      }}
    >
      {Object.entries(statusLabel).map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
