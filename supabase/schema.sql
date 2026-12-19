-- Chạy file này một lần trong Supabase: SQL Editor > New query > dán vào > Run.
create table if not exists public.signups (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null,
  phone      text not null,
  interest   text not null,
  note       text,
  status     text not null default 'new'  -- new | contacted | done
);

-- Bật RLS và không tạo policy nào: chỉ server (service role key) mới đọc/ghi được.
alter table public.signups enable row level security;
