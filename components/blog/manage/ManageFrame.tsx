import BlogFrame from "../BlogFrame";
import "./manage.css";

/** Khung các trang chỉ chủ blog thấy (Bài viết, Thống kê, Sửa hồ sơ): nằm trong giao diện blog, tách khỏi /admin. */
export default function ManageFrame({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <BlogFrame locale="vi" sidebar={false}>
      <div className="mg-head">
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </BlogFrame>
  );
}

export function ManageError({ children }: { children: React.ReactNode }) {
  return (
    <p className="b-disc mg-error" role="alert">
      {children}
    </p>
  );
}
