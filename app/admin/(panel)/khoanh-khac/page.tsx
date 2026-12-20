import { requireAdmin } from "@/lib/container";
import MomentsManager from "@/components/admin/MomentsManager";

export default async function MomentsAdmin() {
  const { moments } = await requireAdmin();
  const list = await moments.list();
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h1 className="text-2xl font-bold text-ink">Khoảnh khắc</h1>
        <a href="/tuyen/khoanh-khac" target="_blank" className="text-sm font-semibold text-accent">Xem trang ↗</a>
      </div>
      <p className="mb-8 text-muted">Ảnh hiện trên trang /tuyen/khoanh-khac, nhóm theo năm chụp, mới nhất trước.</p>
      <MomentsManager moments={list} />
    </div>
  );
}
