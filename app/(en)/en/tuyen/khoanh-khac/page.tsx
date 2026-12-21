import MomentsPage from "@/components/pages/MomentsPage";
import { pageMetadata } from "@/lib/i18n/metadata";

export const metadata = pageMetadata("en", "moments", "/tuyen/khoanh-khac");

// Trang tĩnh; Admin thêm/sửa/xoá ảnh thì làm mới bằng revalidatePath.
export default function Moments() {
  return <MomentsPage locale="en" />;
}
