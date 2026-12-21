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

-- Quyền ở mức bảng (RLS lọc tiếp từng dòng). Supabase mặc định cấp hết quyền nên thu lại trước.
revoke all on public.admins, public.signups, public.site_content, public.moments from anon, authenticated;
grant insert on public.signups to anon;
grant select, insert, update on public.signups to authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;
grant select on public.moments to anon;
grant select, insert, update, delete on public.moments to authenticated;

-- ---------- Thêm bạn làm admin (sửa email nếu cần) ----------
insert into public.admins (email) values ('tuyenvann.97@gmail.com') on conflict do nothing;
