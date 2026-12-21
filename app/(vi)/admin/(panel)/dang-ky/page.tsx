import Link from "next/link";
import { requireAdmin } from "@/lib/container";
import { editSignup } from "@/lib/actions/admin";
import StatusSelect from "@/components/admin/StatusSelect";
import { fmtTime, STATUS_LABEL, STATUS_TONE, zaloLink } from "@/modules/signups/signup.format";
import { SignupStatusSchema } from "@/modules/signups/signup.schema";
import { SIGNUP_STATUSES } from "@/modules/signups/signup.types";

const filters = [{ id: "all", label: "Tất cả" }, ...SIGNUP_STATUSES.map((id) => ({ id, label: STATUS_LABEL[id] }))];

export default async function Signups({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const [{ signups }, params] = await Promise.all([requireAdmin(), searchParams]);
  const parsedStatus = SignupStatusSchema.safeParse(params.status);
  const status = parsedStatus.success ? parsedStatus.data : undefined;
  const q = (params.q ?? "").trim();
  // Lọc và tìm trong database; số đếm cho các nút lọc là truy vấn đếm riêng.
  const [rows, stats] = await Promise.all([signups.list({ status, q }), signups.stats()]);
  const count = (id: string) => (id === "all" ? stats.total : stats.byStatus[id as keyof typeof stats.byStatus]);
  const active = status ?? "all";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Khách đăng ký</h1>
          <p className="text-muted">Từ form Liên hệ trên trang chủ. Đổi trạng thái sau khi đã gọi hoặc nhắn khách.</p>
        </div>
        <a href="/admin/dang-ky/csv" className="a-btn">Tải file CSV</a>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <Link
            key={f.id}
            href={f.id === "all" ? "/admin/dang-ky" : `/admin/dang-ky?status=${f.id}`}
            className={`a-btn a-btn-sm ${active === f.id ? "a-btn-primary" : ""}`}
          >
            {f.label} · {count(f.id)}
          </Link>
        ))}
        <form className="ml-auto w-full sm:w-64">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Tìm tên hoặc số điện thoại" className="a-input" />
        </form>
      </div>

      <div className="a-card mt-5 overflow-x-auto">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Không có đăng ký nào ở mục này.</p>
        ) : (
          <table className="a-table w-full min-w-[760px] text-sm">
            <thead>
              <tr>
                <th>Khách</th>
                <th>Quan tâm</th>
                <th>Lời nhắn</th>
                <th>Ghi chú của bạn</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <p className="font-semibold text-ink">{s.name}</p>
                    {s.phone && (
                      <p className="mt-0.5 flex gap-3">
                        <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="text-accent">{s.phone}</a>
                        <a href={zaloLink(s.phone)} target="_blank" rel="noreferrer" className="text-muted hover:text-accent">Zalo ↗</a>
                      </p>
                    )}
                    {s.email && (
                      <a href={`mailto:${s.email}`} className="mt-0.5 block text-sm text-muted hover:text-accent">
                        {s.email}
                      </a>
                    )}
                    <p className="mt-0.5 text-xs text-muted">{fmtTime(s.created_at)}</p>
                  </td>
                  <td className="whitespace-nowrap">{s.interest}</td>
                  <td className="max-w-[240px] whitespace-pre-line text-muted">{s.note || "—"}</td>
                  <td className="w-[220px]">
                    <form action={editSignup} className="flex gap-1">
                      <input type="hidden" name="id" value={s.id} />
                      <input name="admin_note" defaultValue={s.admin_note ?? ""} placeholder="Ví dụ: hẹn gọi lại T2" className="a-input !py-1.5 text-sm" />
                      <button className="a-btn a-btn-sm" aria-label="Lưu ghi chú">Lưu</button>
                    </form>
                  </td>
                  <td>
                    <StatusSelect id={s.id} status={s.status} tone={STATUS_TONE[s.status]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
