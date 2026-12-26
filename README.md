# Insights Chứng Khoán · Bùi Văn Tuyển

- `/` blog Insights Chứng Khoán: bài mới nhất, nổi bật, theo danh mục; `/bai-viet/<slug>` trang đọc; `/ma/HPG` bài theo mã; `/chu-de/thep` theo chủ đề; `/tim?q=` tìm kiếm.
- `/tu-van` trang tư vấn chứng khoán (không có menu): dịch vụ, gói cộng đồng, liên hệ + form đăng ký.
- `/tuyen` portfolio: về mình, kỹ năng, dự án & ALC, hành trình.
- `/tuyen/khoanh-khac` ảnh kiểu Pinterest theo năm, lọc theo nhóm, bấm ảnh xem lớn.
- `/viet-bai` trình soạn bài (chỉ admin), `/admin` trang quản lý: bài viết, nội dung theo từng trang, Khoảnh khắc (tải ảnh), khách đăng ký.

Next.js 16 (App Router), Tailwind CSS 4, TypeScript, Supabase. Nội dung mặc định ở `content/site.ts`, bản sửa trong Admin lưu ở Supabase.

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

Form có một ô "Email / SĐT" (khách nhập email hoặc số điện thoại). Khách để email thì trong mail báo bấm **Trả lời** là gửi thẳng cho khách. Cần chạy lại `supabase/schema.sql` (thêm cột `email`, cho phép bỏ trống số điện thoại); chưa chạy thì khách chỉ để email sẽ không lưu được.

Danh sách đăng ký xem ở trang `/admin/dang-ky`.

## Trang quản lý `/admin`

- **Nội dung trang**: sửa đầu trang, Về mình, dịch vụ, kỹ năng, dự án, hành trình, gói cộng đồng, liên hệ. Lưu xong trang chủ cập nhật ngay. Phần nào chưa sửa thì dùng nội dung mặc định trong `content/site.ts`; muốn thêm trường mới thì khai báo trong `content/sections.ts`.
- **Khách đăng ký**: lọc theo trạng thái, đổi trạng thái (Mới, Đã liên hệ, Đã mở TK, Rác), ghi chú, gọi hoặc mở Zalo, tải CSV.

Cài đặt đăng nhập:

1. Supabase > **Authentication > Sign In / Providers**: tắt "Allow new users to sign up".
2. **Authentication > Users > Add user**: tạo tài khoản bằng email và mật khẩu của bạn (tick Auto Confirm).
3. Email đó phải có trong bảng `admins` (file `schema.sql` đã thêm sẵn). Thêm admin khác: `insert into public.admins (email) values ('...');`

## Blog

Chạy lại `supabase/schema.sql` (an toàn khi chạy nhiều lần): tạo bảng `posts`, hàm `increment_post_views` (đếm lượt xem) và bucket ảnh `posts`. Khách chỉ đọc được bài đã đăng và đã tới giờ đăng (RLS); chỉ admin tạo/sửa/xoá.

- Viết bài: đăng nhập Admin rồi bấm **Viết bài** trên blog (hoặc vào `/viet-bai`). Quản lý bài (nháp, hẹn giờ, đã đăng, lượt xem, ghim, nhân bản, gỡ, xoá) và xem thống kê ở hai mục **Bài viết** `/quan-ly-blog` và **Thống kê** trong menu trái; **Trang cá nhân** `/tac-gia/tuyen` có nút ⋯ → **Sửa hồ sơ** để đổi ảnh bìa, giới thiệu và liên kết. Bài tự lưu nháp; bấm **Đăng bài** để chọn ảnh bìa, danh mục, mã cổ phiếu, tag, tóm tắt nhanh, đăng ngay hoặc hẹn giờ, ghim vào Tuyển chọn.
- Bôi chữ để định dạng; **$ Mã** biến chữ thành chip dẫn tới `/ma/<MÃ>`. Dòng trống có nút ⊕ để chèn ảnh, bảng, khối code, đường kẻ.
- Trang blog dựng tĩnh, tự làm mới mỗi 5 phút (bài hẹn giờ tự hiện) và ngay khi đăng/sửa bài.
- SEO: `/sitemap.xml`, `/robots.txt`, `/rss.xml`, ảnh chia sẻ tự tạo từ tiêu đề khi bài không có ảnh bìa. Khi có tên miền, đặt biến `NEXT_PUBLIC_SITE_URL` (ví dụ `https://insightschungkhoan.vn`) trên Vercel.

## Khoảnh khắc (Supabase Storage)

Chạy lại `supabase/schema.sql` trong SQL Editor (an toàn khi chạy nhiều lần): tạo bảng `moments` và bucket `moments` (public, tối đa 5 MB, chỉ nhận ảnh; chỉ admin tải lên/xoá). Ảnh được nén sang WebP ngay trên trình duyệt trước khi tải lên, thường còn 200–500 KB.

## Song ngữ VI/EN

Nút `VI | EN` ở đầu trang tư vấn và portfolio. Bản tiếng Anh ở `/en/tu-van`, `/en/tuyen`, `/en/tuyen/khoanh-khac` (`/en` chuyển về `/en/tu-van`). Blog chỉ có tiếng Việt. Trong Admin, mỗi phần nội dung có tab **English** để dịch chữ (ô trống thì dùng câu tiếng Việt); ảnh Khoảnh khắc có mục "English" trong hộp sửa ảnh. Chú thích tiếng Anh cho ảnh cần chạy lại `supabase/schema.sql` (thêm cột `caption_en`, `story_en`).

## Giữ Supabase không bị tạm dừng

Gói Free của Supabase tạm dừng project sau 1 tuần không có truy cập. `vercel.json` khai báo Vercel Cron gọi `/api/keepalive` mỗi ngày lúc 08:00 giờ VN (chỉ chạy trên production). Nên thêm biến `CRON_SECRET` (chuỗi ngẫu nhiên bất kỳ) trên Vercel để chỉ Vercel Cron gọi được route này.

Muốn xem thử Admin khi chưa có Supabase: chạy `npm run dev:demo` (không cần đăng nhập, dữ liệu lưu tạm trong `.data/`). `npm run dev` thường và bản production không bao giờ bật chế độ này: thiếu cấu hình thì `/admin` chuyển về trang chủ.
