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

-- Ai cũng gửi form được, nên database tự chặn dữ liệu bất thường.
alter table public.signups drop constraint if exists signups_valid;
alter table public.signups add constraint signups_valid check (
  char_length(name) between 2 and 100
  and phone ~ '^[0-9+().[:space:]-]{8,20}$'
  and interest in ('Thành viên', 'Khách hàng', 'Khách hàng VIP', 'Hợp tác lập trình')
  and char_length(coalesce(note, '')) <= 1000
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

-- Quyền ở mức bảng (RLS lọc tiếp từng dòng). Supabase mặc định cấp hết quyền nên thu lại trước.
revoke all on public.admins, public.signups, public.site_content from anon, authenticated;
grant insert on public.signups to anon;
grant select, insert, update on public.signups to authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;

-- ---------- Thêm bạn làm admin (sửa email nếu cần) ----------
insert into public.admins (email) values ('tuyenvann.97@gmail.com') on conflict do nothing;
