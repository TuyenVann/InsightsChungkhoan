import { redirect } from "next/navigation";

// Đăng nhập giờ ở /dang-nhap (giao diện blog, dùng chung cho tài khoản người đọc sau này). Link cũ vẫn chạy.
export default function OldLogin() {
  redirect("/dang-nhap?next=/admin");
}
