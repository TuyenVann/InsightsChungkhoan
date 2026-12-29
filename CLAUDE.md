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
  auth/       auth.gateway.ts · supabase-auth.gateway.ts · static-auth.gateway.ts (Demo/Disabled) · key-gate.ts (cửa vào bằng khoá cho công cụ tự động)
  moments/    moment.types/schema.ts · moment.repository.ts · supabase-/local-/null-moment.repository.ts
              moment.service.ts (MomentService đọc cho khách, MomentAdminService thêm/sửa/xoá + upload)
  media/      media.storage.ts (MediaStorage) · supabase-/local-/null-media.storage.ts
  posts/      post.types.ts (client dùng được) · post.schema.ts (zod) · post.extensions.ts (bộ Tiptap DUY NHẤT cho trình soạn + trang đọc)
              post.text.ts (chữ thuần, phút đọc, mục lục) · post.repository.ts · supabase-/local-/null-post.repository.ts
              post.service.ts (PostService cho khách, PostAdminService lưu nháp/đăng/hẹn giờ/gỡ/xoá/tải ảnh)
              post-intake.service.ts (PostIntakeService: nhận bài tự động qua API, luôn lưu nháp)
              post.stats.ts (phép tính thống kê, thuần) · post-stats.service.ts (PostStatsService, đọc post_views_daily)
  feed/       feed.ranking.ts (công thức xếp bài theo người đọc, thuần, có trọng số) · reading-history.ts (ReadingHistory: bài đã đọc, hiện lưu localStorage)
  authors/    author.types.ts · author.service.ts (hồ sơ tác giả, lưu ở phần `author` của site_content; ảnh bìa ở kho "posts")
lib/
  container.ts   composition root: mode supabase | demo | off; service cho khách (không cookie, trang tĩnh)
                 và cho admin (React cache theo request); requireAdmin()/getAdmin()
  supabase/clients.ts · env.ts · actions/admin.ts (server action mỏng)
content/site.ts  nội dung mặc định (menu ☰ của trang phụ cũng ở đây)
components/site/ Hero, Sections (các phần dùng lại giữa trang), MomentsGallery (client: lọc, masonry, lightbox)
components/brand/ Logo.tsx (bản D: full | word | icon) + logo-paths.ts (path sinh từ font Be Vietnam Pro, đừng sửa tay)
components/blog/ giao diện blog riêng (blog.css trong .blog, font Inter Tight + Source Serif 4): BlogFrame (3 cột), BlogHeader, LeftNav,
                 PostCard, Sidebar, PostBody (dựng JSON Tiptap ở server), ArticleClient (mục lục, chia sẻ, đếm view), pages/*, editor/*
lib/client/      compress-image.ts (nén WebP trên trình duyệt trước khi upload)
components/pages/ HomePage, PortfolioPage, MomentsPage: thân trang dùng chung cho hai ngôn ngữ (nhận `locale`)
lib/i18n/        locale.ts (localizeHref, switchLocalePath) · dictionary.ts (chữ giao diện VI/EN) · metadata.ts (title + hreflang)
app/(vi)/        root layout lang="vi": / (blog) · /noi-bat · /chuyen-muc/[cat] · /bai-viet/[slug] · /ma, /ma/[MÃ] · /chu-de, /chu-de/[tag]
                 · /tim · /tu-van (tư vấn, KHÔNG menu) · /tuyen (portfolio) · /tuyen/khoanh-khac · /tac-gia/[slug] và /gioi-thieu (trang tác giả) · /viet-bai[/id] (trình soạn) · /quan-ly-blog (trang Bài viết; /thong-ke; /ho-so sửa trang tác giả; /bai-cua-toi chuyển hướng về đây) · /dang-nhap (một cửa đăng nhập, ?next= quay lại trang cũ) · admin/*
app/(en)/en/     root layout lang="en": /en/tu-van · /en/tuyen · /en/tuyen/khoanh-khac (/en chuyển về /en/tu-van). Blog CHỈ tiếng Việt
app/api/         signup · keepalive (Vercel Cron) · me (nút admin trên trang tĩnh) · views (đếm lượt xem) · nhan-bai (nhận bài tự động)
app/             sitemap.ts · robots.ts · rss.xml · icon.svg · global-not-found.tsx (404 chung cho hai root layout)
```

### Song ngữ VI/EN

- Nút `VI | EN` cạnh nút sáng/tối (components/LangToggle.tsx) mở cùng trang ở ngôn ngữ kia. Tiếng Việt ở đường dẫn gốc, tiếng Anh thêm `/en`.
- Blog chỉ tiếng Việt (Tuyển chọn: trình duyệt tự dịch, tránh trang trùng nội dung). Blog không có nút VI | EN; `localizeHref` giữ nguyên link blog (`isViOnly` trong locale.ts).
- Chữ cố định của giao diện (tiêu đề phần, nút, form) nằm trong `lib/i18n/dictionary.ts`; thêm chữ mới thì thêm cả `vi` và `en`. Client component chỉ nhận phần chữ cần qua props.
- Nội dung sửa trong Admin: bản tiếng Việt lưu key `services`, bản dịch lưu `en:services` (cùng bảng `site_content`). Bản EN chỉ thay chữ (trường text/textarea/strings không `shared`); link, ảnh, bật/tắt, thứ tự danh sách luôn theo tiếng Việt (`modules/content/content.i18n.ts`). Trường không dịch (tên riêng, đường dẫn ảnh, link nội bộ) đánh dấu `shared` trong content.sections.ts.
- Bản dịch mặc định ở `content/site.en.ts`, chỉ áp vào câu tiếng Việt còn đúng như mặc định; câu đã sửa mà chưa dịch thì trang /en hiện tiếng Việt.
- Link nội bộ trong nội dung ("/#lien-he", "/tuyen") đi qua `localizeHref`. Khoảnh khắc có cột tuỳ chọn `caption_en`, `story_en`.

- Thêm nguồn dữ liệu/kênh thông báo: viết class mới implements interface, đăng ký trong `lib/container.ts`. Không thêm `if` vào service.
- Thêm phần nội dung sửa được: khai báo trong `content/site.ts` + `modules/content/content.sections.ts` (+ `SectionKey`, và `page` để Admin nhóm theo trang).
- Trang chủ `/` là blog (kiểu đọc báo dài, cấu trúc 3 cột: menu trái · bài · cột phải). Không sao chép tên, logo, font GT Super/Söhne, icon, chữ giao diện hay code của Medium; dùng logo, font, màu riêng.
- Trang tư vấn ở `/tu-van` (và `/en/tu-van`) giữ thiết kế cũ, tập trung một mục tiêu nên không có menu ☰ (Header không truyền `menu`). Trang phụ truyền `menu`. Link liên hệ là `/tu-van#lien-he`. Phần "Bài viết đề xuất" (`PostService.recommended`) nằm ngay dưới Cộng đồng, lấy 3 bài: bài ghim Tuyển chọn trước, thiếu thì bù bài mới nhất; chưa có bài thì tự ẩn.
- Blog: menu trái không có mục "Về Tuyển"; bấm tên/ảnh tác giả sang trang tác giả `/tac-gia/tuyen` (từ đó có link sang `/tuyen`). Đóng/mở menu trái lưu ở `html[data-nav]`; logo luôn giữ bản đầy đủ. Trang đọc bài cũng có menu trái, mục lục nằm cột phải.
- Menu trái của chủ blog có ba mục riêng: Trang cá nhân (`/tac-gia/tuyen`), Bài viết (`/quan-ly-blog`), Thống kê; Sửa hồ sơ nằm trong nút ⋯ ở trang cá nhân (Tuyển chọn 2026-12-24).
- Quản lý blog tách khỏi trang admin: giao diện blog không có link tới `/admin` (Tuyển chọn 2026-12-24). `/admin` chỉ còn nội dung trang, khoảnh khắc, khách đăng ký, vào bằng đường dẫn.
- Bài viết: nội dung là JSON Tiptap, dựng ở server bằng `@tiptap/static-renderer` (không lưu/chèn HTML thô). Thêm khối mới thì thêm vào `post.extensions.ts` để trình soạn và trang đọc cùng schema. Gắn mã = link `/ma/<MÃ>` (CSS biến thành chip).
- Danh sách bài cuộn tới đâu tải tới đó: `PostFeed` (server, 10 bài đầu, trang vẫn tĩnh) + `MorePosts` (client) gọi `/api/posts?...&offset=`; điều kiện lọc ở `modules/posts/post.query.ts`. Danh sách mới thì dùng lại `PostFeed`.
- Phân phối bài (Tuyển chọn 2026-12-29): tab đầu "Dành cho bạn" xếp theo sở thích, tab chuyên mục mới nhất trước, bài đã đọc xuống cuối, không gắn nhãn "Đã đọc". HTML tĩnh là thứ tự chung; `ReaderFeed` xếp lại 60 bài mới nhất trên trình duyệt trước khi hiện. Nổi bật và Đọc nhiều giống nhau cho mọi khách, theo lượt xem 30 ngày (hàm `recent_views` trong DB). Đã đọc = kéo quá nửa bài hoặc ở lại 10 giây (`ReadTracker`). Lượt xem của admin không đếm.
- Nút chỉ admin thấy trên trang tĩnh (Viết bài, Sửa bài) hỏi `/api/me` từ trình duyệt (`useIsAdmin`), không đọc cookie khi dựng trang.
- Supabase chỉ dùng `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Quyền nằm ở RLS (`supabase/schema.sql`): khách đọc `site_content`, gửi `signups`; admin (bảng `admins`, hàm `is_admin()`) đọc/ghi qua phiên đăng nhập. Đổi quyền thì sửa policy, đừng thêm secret key.
- Bài tự động gửi qua `POST /api/nhan-bai` (multipart: `post` là JSON, ảnh gửi kèm và trong bài ghi `anh:<tên>`; `Authorization: Bearer <khoá>`). Khoá là mật khẩu của tài khoản bot trong Supabase Auth; RLS chỉ cho bot thêm bản nháp và ảnh. Bot không đăng bài, Tuyển duyệt rồi bấm Đăng. Đổi email bot thì sửa cả `key-gate.ts` lẫn hàm `is_post_bot()`.
- Đăng nhập ở `/dang-nhap` (giao diện blog; `/admin/dang-nhap` chuyển về đây). Không phải admin thì `/admin/*` chuyển về trang chủ. Mỗi trang/route admin tự gọi `requireAdmin()` (layout và page chạy song song).
- Hiệu năng: mọi trang công khai dựng tĩnh, lưu trong Admin thì `revalidatePath("/", "layout")`; đếm/lọc/tìm đăng ký chạy trong DB; font qua `next/font`; ảnh qua `next/image`; client component không import zod hay dữ liệu mặc định.

## Lệnh

- `npm run dev`: chạy local với `.env.local` (Supabase thật).
- `npm run dev:demo`: Admin chế độ demo, không cần Supabase, không cần đăng nhập (chỉ khi chưa có biến Supabase).
- `npm run build`: kiểm tra build trước khi đưa Tuyển duyệt.
- Xem trước: dùng link Vercel của nhánh (staging: https://staging-insightschungkhoan.vercel.app).
- Luồng git: nhánh mới từ `staging` → push nhánh → merge vào `staging` → PR `staging` → `main` (production). Không sửa thẳng `main`.

## Hướng đi

- Phase 1: portfolio + Admin (xong); blog phân tích mã + kiến thức (3 danh mục cố định trong code, tag, mã cổ phiếu, `/ma/HPG`), soạn bài ở `/viet-bai` (nhánh feat/blog).
- Trong bài viết: hộp tác giả cuối bài "Bùi Văn Tuyển · Tư vấn chứng khoán tại SSI" + link nhỏ "Trao đổi với Tuyển", một dòng nhẹ mời vào nhóm Zalo. Nút mở tài khoản SSI chỉ ở trang chủ (Cộng đồng) và Về mình, không đặt trong bài.
- Sau này nếu trang có giá trị: tài khoản người dùng (đăng nhập email và số điện thoại), cộng đồng kiểu Medium. Giữ một app Next.js chia module, tách NestJS khi cần.
- Chưa có: tên miền (đặt `NEXT_PUBLIC_SITE_URL` khi có), tài khoản người đọc, bình luận.
