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

1. Tạo project miễn phí trên supabase.com. Vào **SQL Editor**, chạy file `supabase/schema.sql` (tạo bảng, policy RLS và thêm email admin).
2. Lấy `Project URL` (**Project Settings > Data API**) và publishable key (**Project Settings > API Keys**). Web chỉ cần 2 giá trị này, không dùng secret key: quyền đọc/ghi do RLS quyết định.
3. Tạo tài khoản resend.com (dùng email muốn nhận thông báo), vào **API Keys** tạo key.
4. Trên Vercel: **Settings > Environment Variables**, thêm các biến trong `.env.example`. Chạy local thì copy thành `.env.local`.
5. Có tên miền riêng thì xác thực tên miền trong Resend và đổi `RESEND_FROM` thành `Tuyển <hello@tenmien.vn>`.

Danh sách đăng ký xem ở trang `/admin/dang-ky`.

## Trang quản lý `/admin`

- **Nội dung trang**: sửa đầu trang, Về mình, dịch vụ, kỹ năng, dự án, hành trình, gói cộng đồng, liên hệ. Lưu xong trang chủ cập nhật ngay. Phần nào chưa sửa thì dùng nội dung mặc định trong `content/site.ts`; muốn thêm trường mới thì khai báo trong `content/sections.ts`.
- **Khách đăng ký**: lọc theo trạng thái, đổi trạng thái (Mới, Đã liên hệ, Đã mở TK, Rác), ghi chú, gọi hoặc mở Zalo, tải CSV.

Cài đặt đăng nhập:

1. Supabase > **Authentication > Sign In / Providers**: tắt "Allow new users to sign up".
2. **Authentication > Users > Add user**: tạo tài khoản bằng email và mật khẩu của bạn (tick Auto Confirm).
3. Email đó phải có trong bảng `admins` (file `schema.sql` đã thêm sẵn). Thêm admin khác: `insert into public.admins (email) values ('...');`

Muốn xem thử Admin khi chưa có Supabase: chạy `npm run dev:demo` (không cần đăng nhập, dữ liệu lưu tạm trong `.data/`). `npm run dev` thường và bản production không bao giờ bật chế độ này: thiếu cấu hình thì `/admin` chuyển về trang chủ.
