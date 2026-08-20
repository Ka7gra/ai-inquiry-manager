-- AI Inquiry Manager — Phase 0 schema
-- Target: Supabase PostgreSQL
-- Apply with Supabase CLI or the SQL editor. Do not run against production from local secrets.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- Extends auth.users. Application code must not treat this as a credentials table.
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text not null default 'agent' check (role in ('agent', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute procedure public.set_updated_at();

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- inquiry_categories
-- Lookup table so labels can change without a code deploy.
-- Application seed codes: SALES, SUPPORT, BILLING, PARTNERSHIP, OTHER
-- ---------------------------------------------------------------------------

create table public.inquiry_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.inquiry_categories (code, label, description, sort_order)
values
  ('SALES', '営業', '製品導入・見積・商談に関する問い合わせ', 10),
  ('SUPPORT', 'サポート', '利用方法・不具合・技術的な支援', 20),
  ('BILLING', '請求', '請求書・支払・契約更新', 30),
  ('PARTNERSHIP', '提携', '協業・代理店・共同事業', 40),
  ('OTHER', 'その他', '上記に当てはまらない問い合わせ', 90);

-- ---------------------------------------------------------------------------
-- inquiries
-- Source of truth for customer inquiries.
-- AI fields are the latest validated snapshot for list/detail views.
-- category_id / priority stay nullable until analysis or a human sets them.
-- ---------------------------------------------------------------------------

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  company_name text,
  subject text not null,
  body text not null,
  status text not null default 'NEW' check (status in ('NEW', 'IN_PROGRESS', 'COMPLETED')),
  category_id uuid references public.inquiry_categories (id),
  priority text check (priority in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  ai_summary text,
  ai_suggested_reply text,
  assigned_to uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiries_customer_name_length check (char_length(customer_name) between 1 and 100),
  constraint inquiries_customer_email_length check (char_length(customer_email) between 3 and 320),
  constraint inquiries_subject_length check (char_length(subject) between 1 and 200),
  constraint inquiries_body_length check (char_length(body) between 1 and 10000)
);

create trigger inquiries_set_updated_at
before update on public.inquiries
for each row
execute procedure public.set_updated_at();

create index inquiries_status_idx on public.inquiries (status);
create index inquiries_priority_idx on public.inquiries (priority);
create index inquiries_category_id_idx on public.inquiries (category_id);
create index inquiries_created_at_idx on public.inquiries (created_at desc);
create index inquiries_assigned_to_idx on public.inquiries (assigned_to);

-- ---------------------------------------------------------------------------
-- ai_analysis_runs
-- One row per model call. Invalid or failed output is stored, never trusted.
-- ---------------------------------------------------------------------------

create table public.ai_analysis_runs (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  model text not null,
  prompt_version text not null,
  status text not null check (status in ('PENDING', 'SUCCEEDED', 'FAILED', 'INVALID')),
  raw_response jsonb,
  parsed_result jsonb,
  error_message text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index ai_analysis_runs_inquiry_id_created_at_idx
  on public.ai_analysis_runs (inquiry_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Grants
-- anon has no access. authenticated is the console user.
-- service_role (used only on the server) bypasses RLS by design.
-- ---------------------------------------------------------------------------

revoke all on table public.profiles from anon, public;
revoke all on table public.inquiry_categories from anon, public;
revoke all on table public.inquiries from anon, public;
revoke all on table public.ai_analysis_runs from anon, public;

grant select, update on table public.profiles to authenticated;
grant select on table public.inquiry_categories to authenticated;
grant select, insert, update on table public.inquiries to authenticated;
grant select, insert on table public.ai_analysis_runs to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- MVP is single-tenant: any authenticated user can work inquiries.
-- Multi-tenant (organization_id) is intentionally deferred.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.inquiry_categories enable row level security;
alter table public.inquiries enable row level security;
alter table public.ai_analysis_runs enable row level security;

create policy "authenticated users can view profiles"
  on public.profiles
  for select
  to authenticated
  using (true);

create policy "users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "authenticated users can view categories"
  on public.inquiry_categories
  for select
  to authenticated
  using (true);

create policy "authenticated users can view inquiries"
  on public.inquiries
  for select
  to authenticated
  using (true);

create policy "authenticated users can insert inquiries"
  on public.inquiries
  for insert
  to authenticated
  with check (true);

create policy "authenticated users can update inquiries"
  on public.inquiries
  for update
  to authenticated
  using (true)
  with check (true);

create policy "authenticated users can view analysis runs"
  on public.ai_analysis_runs
  for select
  to authenticated
  using (true);

create policy "authenticated users can insert analysis runs"
  on public.ai_analysis_runs
  for insert
  to authenticated
  with check (true);
