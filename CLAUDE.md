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

Kiến trúc theo module nghiệp vụ, áp SOLID: UI và server action chỉ gọi service; service phụ thuộc interface repository; chọn nguồn dữ liệu ở đúng một chỗ.

```
modules/
  shared/     result.ts (Result, ServiceUnavailableError) · json-file-store.ts (demo)
  content/    content.fields.ts (kiểu trường, dùng được ở client) · content.sections.ts (14 phần + zod schema, cache)
              content.repository.ts (ContentReader/ContentWriter) · supabase-/local-/null-content.repository.ts
              content.service.ts (gộp bản lưu + mặc định, save, reset)
  signups/    signup.types/schema/format/csv.ts · signup.repository.ts (SignupWriter/SignupAdminRepository)
              supabase-/local-/null-signup.repository.ts · signup.notifier.ts (Resend/Noop) · signup.service.ts
  auth/       auth.gateway.ts · supabase-auth.gateway.ts · static-auth.gateway.ts (Demo/Disabled)
  moments/    moment.types/schema.ts · moment.repository.ts · supabase-/local-/null-moment.repository.ts
              moment.service.ts (MomentService đọc cho khách, MomentAdminService thêm/sửa/xoá + upload)
  media/      media.storage.ts (MediaStorage) · supabase-/local-/null-media.storage.ts
lib/
  container.ts   composition root: mode supabase | demo | off; service cho khách (không cookie, trang tĩnh)
                 và cho admin (React cache theo request); requireAdmin()/getAdmin()
  supabase/clients.ts · env.ts · actions/admin.ts (server action mỏng)
content/site.ts  nội dung mặc định (menu ☰ của trang phụ cũng ở đây)
components/site/ Hero, Sections (các phần dùng lại giữa trang), MomentsGallery (client: lọc, masonry, lightbox)
lib/client/      compress-image.ts (nén WebP trên trình duyệt trước khi upload)
components/pages/ HomePage, PortfolioPage, MomentsPage: thân trang dùng chung cho hai ngôn ngữ (nhận `locale`)
lib/i18n/        locale.ts (localizeHref, switchLocalePath) · dictionary.ts (chữ giao diện VI/EN) · metadata.ts (title + hreflang)
app/(vi)/        root layout lang="vi": / (tư vấn, KHÔNG menu) · /tuyen (portfolio) · /tuyen/khoanh-khac · admin/*
app/(en)/en/     root layout lang="en": /en · /en/tuyen · /en/tuyen/khoanh-khac (cùng view, locale="en")
app/api/         signup · keepalive (Vercel Cron) · app/global-not-found.tsx (404 chung cho hai root layout)
```

### Song ngữ VI/EN

- Nút `VI | EN` cạnh nút sáng/tối (components/LangToggle.tsx) mở cùng trang ở ngôn ngữ kia. Tiếng Việt ở đường dẫn gốc, tiếng Anh thêm `/en`.
- Chữ cố định của giao diện (tiêu đề phần, nút, form) nằm trong `lib/i18n/dictionary.ts`; thêm chữ mới thì thêm cả `vi` và `en`. Client component chỉ nhận phần chữ cần qua props.
- Nội dung sửa trong Admin: bản tiếng Việt lưu key `services`, bản dịch lưu `en:services` (cùng bảng `site_content`). Bản EN chỉ thay chữ (trường text/textarea/strings không `shared`); link, ảnh, bật/tắt, thứ tự danh sách luôn theo tiếng Việt (`modules/content/content.i18n.ts`). Trường không dịch (tên riêng, đường dẫn ảnh, link nội bộ) đánh dấu `shared` trong content.sections.ts.
- Bản dịch mặc định ở `content/site.en.ts`, chỉ áp vào câu tiếng Việt còn đúng như mặc định; câu đã sửa mà chưa dịch thì trang /en hiện tiếng Việt.
- Link nội bộ trong nội dung ("/#lien-he", "/tuyen") đi qua `localizeHref`. Khoảnh khắc có cột tuỳ chọn `caption_en`, `story_en`.

- Thêm nguồn dữ liệu/kênh thông báo: viết class mới implements interface, đăng ký trong `lib/container.ts`. Không thêm `if` vào service.
- Thêm phần nội dung sửa được: khai báo trong `content/site.ts` + `modules/content/content.sections.ts` (+ `SectionKey`, và `page` để Admin nhóm theo trang).
- Trang chủ `/` (và `/en`) là trang tư vấn, tập trung một mục tiêu nên không có menu ☰ (Header không truyền `menu`). Trang phụ truyền `menu`. Khi có forum, trang tư vấn chuyển sang `/tu-van` (redirect).
- Supabase chỉ dùng `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Quyền nằm ở RLS (`supabase/schema.sql`): khách đọc `site_content`, gửi `signups`; admin (bảng `admins`, hàm `is_admin()`) đọc/ghi qua phiên đăng nhập. Đổi quyền thì sửa policy, đừng thêm secret key.
- Không phải admin thì `/admin/*` chuyển về trang chủ; chỉ `/admin/dang-nhap` mở. Mỗi trang/route admin tự gọi `requireAdmin()` (layout và page chạy song song).
- Hiệu năng: mọi trang công khai dựng tĩnh, lưu trong Admin thì `revalidatePath("/", "layout")`; đếm/lọc/tìm đăng ký chạy trong DB; font qua `next/font`; ảnh qua `next/image`; client component không import zod hay dữ liệu mặc định.

## Lệnh

- `npm run dev`: chạy local với `.env.local` (Supabase thật).
- `npm run dev:demo`: Admin chế độ demo, không cần Supabase, không cần đăng nhập (chỉ khi chưa có biến Supabase).
- `npm run build`: kiểm tra build trước khi đưa Tuyển duyệt.
- Xem trước: dùng link Vercel của nhánh (staging: https://staging-insightschungkhoan.vercel.app).
- Luồng git: nhánh mới từ `staging` → push nhánh → merge vào `staging` → PR `staging` → `main` (production). Không sửa thẳng `main`.

## Hướng đi

- Phase 1 (đang làm): portfolio + Admin (xong), sau đó blog phân tích mã + kiến thức (danh mục, tag, mã cổ phiếu, trang `/ma/HPG`), soạn bài trong Admin.
- Trong bài viết: hộp tác giả cuối bài "Bùi Văn Tuyển · Tư vấn chứng khoán tại SSI" + link nhỏ "Trao đổi với Tuyển", một dòng nhẹ mời vào nhóm Zalo. Nút mở tài khoản SSI chỉ ở trang chủ (Cộng đồng) và Về mình, không đặt trong bài.
- Sau này nếu trang có giá trị: tài khoản người dùng (đăng nhập email và số điện thoại), cộng đồng kiểu Medium. Giữ một app Next.js chia module, tách NestJS khi cần.
- Chưa có: tên miền, SEO (sitemap, ảnh chia sẻ).
