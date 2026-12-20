-- Chạy file này trong Supabase: SQL Editor > New query > dán vào > Run. Chạy lại nhiều lần vẫn an toàn.

-- Khách đăng ký từ form Liên hệ.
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

-- Nội dung trang chủ sửa trong Admin. Mỗi dòng là một phần (profile, tiers, experience...).
create table if not exists public.site_content (
  key        text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Bật RLS và không tạo policy nào: chỉ server (service role key) mới đọc/ghi được.
alter table public.signups enable row level security;
alter table public.site_content enable row level security;
