-- Chạy file này trong Supabase: SQL Editor > New query > dán vào > Run. Chạy lại nhiều lần vẫn an toàn.
-- Web chỉ dùng publishable key, nên mọi quyền đọc/ghi nằm ở các policy RLS dưới đây.

-- ---------- Admin ----------
-- Danh sách email được vào trang /admin. Thêm admin: insert into public.admins (email) values ('...');
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;  -- không policy: web không đọc trực tiếp được bảng này

-- true nếu người đang đăng nhập là admin. security definer để đọc được bảng admins dù có RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- Khách đăng ký từ form Liên hệ ----------
create table if not exists public.signups (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null,
  phone      text not null,
  interest   text not null,
  note       text,
  status     text not null default 'new'  -- new | contacted | done | spam
);
alter table public.signups add column if not exists admin_note text;
-- Form có một ô "Email / SĐT": khách để email hoặc số điện thoại, ít nhất một cái.
alter table public.signups add column if not exists email text;
alter table public.signups alter column phone drop not null;

-- Ai cũng gửi form được, nên database tự chặn dữ liệu bất thường.
alter table public.signups drop constraint if exists signups_valid;
alter table public.signups add constraint signups_valid check (
  char_length(name) between 2 and 100
  and (phone is null or phone ~ '^[0-9+().[:space:]-]{8,20}$')
  and (phone is not null or email is not null)
  and interest in ('Thành viên', 'Khách hàng', 'Khách hàng VIP', 'Hợp tác lập trình')
  and char_length(coalesce(note, '')) <= 1000
  and (email is null or (char_length(email) <= 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'))
  and status in ('new', 'contacted', 'done', 'spam')
  and char_length(coalesce(admin_note, '')) <= 2000
);

alter table public.signups enable row level security;
drop policy if exists "signups: ai cũng gửi được" on public.signups;
create policy "signups: ai cũng gửi được" on public.signups
  for insert to anon, authenticated
  with check (status = 'new' and admin_note is null);
drop policy if exists "signups: admin xem" on public.signups;
create policy "signups: admin xem" on public.signups
  for select to authenticated using (public.is_admin());
drop policy if exists "signups: admin cập nhật" on public.signups;
create policy "signups: admin cập nhật" on public.signups
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Nội dung trang chủ sửa trong Admin ----------
create table if not exists public.site_content (
  key        text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "site_content: ai cũng đọc" on public.site_content;
create policy "site_content: ai cũng đọc" on public.site_content
  for select to anon, authenticated using (true);
drop policy if exists "site_content: admin ghi" on public.site_content;
create policy "site_content: admin ghi" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Khoảnh khắc (trang /tuyen/khoanh-khac) ----------
create table if not exists public.moments (
  id         bigint generated always as identity primary key,
  taken_on   date not null,
  category   text not null,
  caption    text not null default '',  -- có thể để trống
  story      text,
  image_path text not null unique,  -- đường dẫn trong bucket "moments", ví dụ 2026/uuid.webp
  width      int not null,
  height     int not null,
  created_at timestamptz not null default now()
);
-- Bản tiếng Anh cho trang /en (không bắt buộc). "if not exists" để chạy lại file này trên DB cũ vẫn được.
alter table public.moments add column if not exists caption_en text;
alter table public.moments add column if not exists story_en text;
alter table public.moments drop constraint if exists moments_valid;
alter table public.moments add constraint moments_valid check (
  category in ('chung-khoan', 'the-thao', 'cuoc-song')
  and char_length(caption) <= 200
  and char_length(coalesce(story, '')) <= 3000
  and char_length(coalesce(caption_en, '')) <= 200
  and char_length(coalesce(story_en, '')) <= 3000
  and width between 1 and 10000 and height between 1 and 10000
);
-- Trang đọc theo thứ tự này, index giúp sắp xếp không phải quét cả bảng.
create index if not exists moments_newest_idx on public.moments (taken_on desc, id desc);

alter table public.moments enable row level security;
drop policy if exists "moments: ai cũng xem" on public.moments;
create policy "moments: ai cũng xem" on public.moments
  for select to anon, authenticated using (true);
drop policy if exists "moments: admin ghi" on public.moments;
create policy "moments: admin ghi" on public.moments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Bucket ảnh public (ai cũng xem qua URL), tối đa 5 MB, chỉ nhận ảnh. Chỉ admin được tải lên/xoá.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments', 'moments', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "moments files: admin xem" on storage.objects;
create policy "moments files: admin xem" on storage.objects
  for select to authenticated using (bucket_id = 'moments' and public.is_admin());
drop policy if exists "moments files: admin tải lên" on storage.objects;
create policy "moments files: admin tải lên" on storage.objects
  for insert to authenticated with check (bucket_id = 'moments' and public.is_admin());
drop policy if exists "moments files: admin sửa" on storage.objects;
create policy "moments files: admin sửa" on storage.objects
  for update to authenticated using (bucket_id = 'moments' and public.is_admin()) with check (bucket_id = 'moments' and public.is_admin());
drop policy if exists "moments files: admin xoá" on storage.objects;
create policy "moments files: admin xoá" on storage.objects
  for delete to authenticated using (bucket_id = 'moments' and public.is_admin());

-- ---------- Blog: bài viết ----------
-- Nội dung bài là JSON của trình soạn Tiptap, dựng thành HTML ở server (không lưu HTML thô).
-- Danh mục cố định trong code; mã cổ phiếu và tag là mảng (index GIN) để lọc /ma/HPG, /chu-de/thep ngay trong DB.
create table if not exists public.posts (
  id              bigint generated always as identity primary key,
  slug            text not null unique,
  title           text not null default '',
  subtitle        text not null default '',
  summary         text not null default '',          -- hộp "Tóm tắt nhanh": mỗi dòng "Nhãn: nội dung"
  content         jsonb not null default '{"type":"doc","content":[]}',
  cover_path      text,                               -- đường dẫn trong bucket "posts"
  category        text not null default 'phan-tich-ma',
  symbols         text[] not null default '{}',       -- mã cổ phiếu, viết hoa: {HPG,HSG}
  tags            text[] not null default '{}',       -- nhãn hiển thị: {Thép,"Vật liệu xây dựng"}
  tag_slugs       text[] not null default '{}',       -- cùng thứ tự với tags, không dấu: {thep,vat-lieu-xay-dung}
  status          text not null default 'draft',
  published_at    timestamptz,                        -- ngày trong tương lai = hẹn giờ đăng
  featured        boolean not null default false,     -- ghim vào "Tuyển chọn"
  reading_minutes int not null default 1,
  views           int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
alter table public.posts drop constraint if exists posts_valid;
alter table public.posts add constraint posts_valid check (
  status in ('draft', 'published')
  and category in ('phan-tich-ma', 'kien-thuc', 'nhan-dinh-thi-truong')
  and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120
  and char_length(title) <= 200 and char_length(subtitle) <= 400 and char_length(summary) <= 2000
  and cardinality(symbols) <= 5 and cardinality(tags) <= 8 and cardinality(tag_slugs) = cardinality(tags)
  and (status = 'draft' or (published_at is not null and char_length(title) > 0))
);
-- Trang chủ blog đọc "bài đã đăng, mới nhất trước"; index một phần chỉ gồm bài đã đăng.
create index if not exists posts_published_idx on public.posts (published_at desc, id desc) where status = 'published';
create index if not exists posts_symbols_idx on public.posts using gin (symbols);
create index if not exists posts_tag_slugs_idx on public.posts using gin (tag_slugs);
-- Tác giả: hiện chỉ Tuyển viết, nhưng lưu sẵn để sau này có nhiều tác giả không phải bù dữ liệu.
alter table public.posts add column if not exists author_id uuid default auth.uid() references auth.users (id) on delete set null;
create index if not exists posts_author_idx on public.posts (author_id, updated_at desc);

-- Lượt xem theo ngày (giờ VN) cho trang thống kê; posts.views vẫn giữ tổng để trang công khai đọc nhanh.
create table if not exists public.post_views_daily (
  post_id bigint not null references public.posts (id) on delete cascade,
  day     date   not null,
  views   int    not null default 0,
  primary key (post_id, day)
);
create index if not exists post_views_daily_day_idx on public.post_views_daily (day);
alter table public.post_views_daily enable row level security;
drop policy if exists "post_views_daily: admin xem" on public.post_views_daily;
create policy "post_views_daily: admin xem" on public.post_views_daily
  for select to authenticated using (public.is_admin());

alter table public.posts enable row level security;
drop policy if exists "posts: khách đọc bài đã đăng" on public.posts;
create policy "posts: khách đọc bài đã đăng" on public.posts
  for select to anon, authenticated using (status = 'published' and published_at <= now());
drop policy if exists "posts: admin toàn quyền" on public.posts;
create policy "posts: admin toàn quyền" on public.posts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Đếm lượt xem: khách không có quyền update bảng, chỉ gọi hàm này (chỉ tăng views của bài đang hiện).
create or replace function public.increment_post_views(p_slug text)
returns void language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  update public.posts set views = views + 1
  where slug = p_slug and status = 'published' and published_at <= now()
  returning id into v_id;
  if v_id is not null then
    insert into public.post_views_daily (post_id, day, views)
    values (v_id, (now() at time zone 'Asia/Ho_Chi_Minh')::date, 1)
    on conflict (post_id, day) do update set views = post_views_daily.views + 1;
  end if;
end;
$$;
revoke all on function public.increment_post_views(text) from public;
grant execute on function public.increment_post_views(text) to anon, authenticated;

-- Lượt xem 30 ngày gần nhất của một bài, API đọc được như một cột của posts (tab Nổi bật, ô Đọc nhiều).
-- Khách không đọc được post_views_daily, hàm chỉ trả tổng. Đổi số ngày thì sửa cả RECENT_VIEW_DAYS trong post.types.ts.
create or replace function public.recent_views(p public.posts)
returns bigint language sql stable security definer set search_path = '' as $$
  select coalesce(sum(v.views), 0) from public.post_views_daily v
  where v.post_id = p.id and v.day > (now() at time zone 'Asia/Ho_Chi_Minh')::date - 30;
$$;
revoke all on function public.recent_views(public.posts) from public;
grant execute on function public.recent_views(public.posts) to anon, authenticated;

-- Ảnh bìa và ảnh trong bài: bucket public, chỉ admin tải lên/xoá.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posts', 'posts', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "posts files: admin xem" on storage.objects;
create policy "posts files: admin xem" on storage.objects
  for select to authenticated using (bucket_id = 'posts' and public.is_admin());
drop policy if exists "posts files: admin tải lên" on storage.objects;
create policy "posts files: admin tải lên" on storage.objects
  for insert to authenticated with check (bucket_id = 'posts' and public.is_admin());
drop policy if exists "posts files: admin xoá" on storage.objects;
create policy "posts files: admin xoá" on storage.objects
  for delete to authenticated using (bucket_id = 'posts' and public.is_admin());

-- ---------- Bot gửi bài tự động (POST /api/nhan-bai) ----------
-- Tạo tài khoản: Authentication > Users > Add user, email đúng như dưới đây, mật khẩu chính là khoá API (từ 32 ký tự), bật Auto Confirm.
-- Bot chỉ thêm được BẢN NHÁP và ảnh: không đăng, sửa, xoá bài, không đọc khách đăng ký. Lộ khoá thì đổi mật khẩu của bot.
create or replace function public.is_post_bot()
returns boolean language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'bot-dang-bai@insights.invalid';
$$;
revoke all on function public.is_post_bot() from public, anon;
grant execute on function public.is_post_bot() to authenticated;

drop policy if exists "posts: bot xem bài của mình" on public.posts;
create policy "posts: bot xem bài của mình" on public.posts
  for select to authenticated using (public.is_post_bot() and author_id = auth.uid());
drop policy if exists "posts: bot thêm bản nháp" on public.posts;
create policy "posts: bot thêm bản nháp" on public.posts
  for insert to authenticated with check (public.is_post_bot() and author_id = auth.uid() and status = 'draft' and not featured and views = 0);
drop policy if exists "posts files: bot tải lên" on storage.objects;
create policy "posts files: bot tải lên" on storage.objects
  for insert to authenticated with check (bucket_id = 'posts' and public.is_post_bot());

-- Quyền ở mức bảng (RLS lọc tiếp từng dòng). Supabase mặc định cấp hết quyền nên thu lại trước.
revoke all on public.admins, public.signups, public.site_content, public.moments, public.posts, public.post_views_daily from anon, authenticated;
grant insert on public.signups to anon;
grant select, insert, update on public.signups to authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;
grant select on public.moments to anon;
grant select, insert, update, delete on public.moments to authenticated;
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant select on public.post_views_daily to authenticated;

-- ---------- Thêm bạn làm admin (sửa email nếu cần) ----------
insert into public.admins (email) values ('tuyenbv.dev@gmail.com') on conflict do nothing;
