# Portfolio · Tuyển Insights

Trang giới thiệu cá nhân: kinh nghiệm, dịch vụ, cộng đồng và quyền lợi khách hàng, bài viết chứng khoán, form đăng ký.

- Next.js 16 (App Router), Tailwind CSS 4, TypeScript
- Nội dung hiện nằm trong `content/site.ts` (sẽ chuyển sang trang quản lý ở bước sau)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
STATIC_EXPORT=1 npm run build   # xuất HTML tĩnh ra out/
```

Triển khai: kết nối repo này với Vercel, không cần cấu hình thêm.

## Form đăng ký (Supabase + email)

Khi có người gửi form, `/api/signup` lưu vào bảng `signups` trên Supabase rồi gửi email báo qua Resend.

1. Tạo project miễn phí trên supabase.com. Vào **SQL Editor**, chạy file `supabase/schema.sql`.
2. Vào **Project Settings > API**, lấy `Project URL` và khoá `service_role`.
3. Tạo tài khoản resend.com (dùng email muốn nhận thông báo), vào **API Keys** tạo key.
4. Trên Vercel: **Settings > Environment Variables**, thêm các biến trong `.env.example`. Chạy local thì copy thành `.env.local`.
5. Có tên miền riêng thì xác thực tên miền trong Resend và đổi `RESEND_FROM` thành `Tuyển <hello@tenmien.vn>`.

Danh sách đăng ký xem trong Supabase: **Table Editor > signups** (trang admin sẽ làm ở bước sau).
