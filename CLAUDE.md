# Portfolio Bùi Văn Tuyển

Trang cá nhân của Tuyển: tư vấn chứng khoán tại SSI, nhà đầu tư, từng là Software Developer, thương hiệu thể thao ALC – Anh Lính Chì. Mục tiêu số 1: kéo khách mở tài khoản SSI và xây thương hiệu cá nhân. Người đọc: khách hàng hiện tại và nhà đầu tư mới.

Đọc thêm `AGENTS.md` (Next.js 16 có thay đổi lớn, tra `node_modules/next/dist/docs/` trước khi viết code).

## Cách làm việc với Tuyển

- Trả lời bằng tiếng Việt, ngắn gọn, thoải mái (gọi "bro" được).
- **Không bao giờ push lên GitHub khi chưa được Tuyển đồng ý.** Quy trình: làm trên máy → cho xem demo (chạy thử, ảnh chụp) → Tuyển duyệt → mới commit/push.
- Thay đổi lớn về thiết kế hoặc cấu trúc thì hỏi trước khi làm. Chủ động đề xuất ý tưởng và hỏi lại để ra đúng sản phẩm Tuyển muốn.
- Không đưa khoá bí mật (Resend key...) vào code, commit hay chat. Chỉ đặt trong `.env.local` hoặc biến môi trường Vercel. Web không dùng Supabase secret key.
- Không đưa thông tin sức khoẻ của ALC lên trang.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. Dark mode theo class `dark` trên `<html>`.
- Font Josefin Sans + Dancing Script (có tiếng Việt). Bảng màu kiểu Luique: nền kem `#f0ebe3`, xanh `#29a587`, tối `#1d222a`/`#222831`. Thiết kế dựng từ đầu, không dùng code/asset của template Luique.
- Supabase (Postgres + Auth), Resend cho email. Dự kiến deploy Vercel.

## Cấu trúc

- `app/page.tsx`: trang chủ (một trang nhiều phần). Nội dung lấy qua `lib/content.ts`.
- `content/site.ts`: nội dung mặc định. `content/sections.ts`: mô tả các phần sửa được trong Admin (trường, nhãn, zod schema tự dựng từ đây). Thêm trường mới thì khai báo ở cả hai file.
- Supabase chỉ dùng `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Mọi quyền nằm ở RLS trong `supabase/schema.sql`: khách đọc `site_content` và gửi `signups`; admin (email trong bảng `admins`, hàm `is_admin()`) đọc/ghi qua phiên đăng nhập. Đổi quyền thì sửa policy, đừng thêm secret key.
- `lib/store.ts`: đọc/ghi Supabase (`publicClient` cho khách, `authClient` mang cookie cho admin). Chế độ demo (`npm run dev:demo`, cờ `ADMIN_DEMO=1`) lưu vào `.data/`.
- `lib/admin.ts`: kiểm tra quyền admin (Supabase Auth + `is_admin()`). Không phải admin thì chuyển về trang chủ; chỉ `/admin/dang-nhap` mở cho người lạ. Mỗi trang admin và route đều gọi `requireAdmin()`/`getAdmin()` riêng, không chỉ dựa vào layout.
- `lib/actions/admin.ts`: server actions (đăng nhập, lưu nội dung, cập nhật đăng ký).
- `app/admin/`: trang quản lý (`/admin`, `/admin/noi-dung`, `/admin/dang-ky`, `/admin/dang-nhap`). `proxy.ts` làm mới phiên đăng nhập.
- `app/api/signup/route.ts`: form Liên hệ → lưu `signups` → email báo Tuyển.
- `supabase/schema.sql`: bảng, ràng buộc và policy RLS (chạy lại nhiều lần vẫn an toàn).

## Lệnh

- `npm run dev`: chạy local với `.env.local` (Supabase thật).
- `npm run dev:demo`: Admin chế độ demo, không cần Supabase, không cần đăng nhập (chỉ khi chưa có biến Supabase).
- `npm run build`: kiểm tra build trước khi đưa Tuyển duyệt.
- `STATIC_EXPORT=1 npx next build`: xuất tĩnh để xem trước; cần tạm dời `app/api`, `app/admin`, `proxy.ts` ra ngoài.

## Hướng đi

- Phase 1 (đang làm): portfolio + Admin (xong), sau đó blog phân tích mã + kiến thức (danh mục, tag, mã cổ phiếu, trang `/ma/HPG`), soạn bài trong Admin.
- Trong bài viết: hộp tác giả cuối bài "Bùi Văn Tuyển · Tư vấn chứng khoán tại SSI" + link nhỏ "Trao đổi với Tuyển", một dòng nhẹ mời vào nhóm Zalo. Nút mở tài khoản SSI chỉ ở trang chủ (Cộng đồng) và Về mình, không đặt trong bài.
- Sau này nếu trang có giá trị: tài khoản người dùng (đăng nhập email và số điện thoại), cộng đồng kiểu Medium. Giữ một app Next.js chia module, tách NestJS khi cần.
- Chưa có: upload ảnh (Supabase Storage), tên miền, SEO.
