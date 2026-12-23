import { permanentRedirect } from "next/navigation";

// Blog chỉ có tiếng Việt (trình duyệt tự dịch được). Bản tiếng Anh bắt đầu từ trang tư vấn.
export default function EnHome() {
  permanentRedirect("/en/tu-van");
}
