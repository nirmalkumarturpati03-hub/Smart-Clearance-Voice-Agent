-- Smart Clearance Voice Agent — Supabase PostgreSQL Schema
-- Hardened for RLS performance, strict role authorization, FK indexes, and Storage upsert.

create extension if not exists "pgcrypto";

-- 1. Reference table: Official Government Ministries / Departments (no mock applications)
create table if not exists public.ministries (
  id text primary key,
  name text not null,
  short_code text not null,
  sla_days integer not null default 5,
  created_at timestamptz not null default now()
);

insert into public.ministries (id, name, short_code, sla_days) values
  ('revenue', 'Department of Revenue & Land Records', 'DRLR', 5),
  ('building-plan', 'Building Plan Approval Authority', 'BPAA', 7),
  ('fire', 'Department of Fire & Rescue Services', 'DFRS', 6),
  ('pcb', 'State Pollution Control Board (SPCB)', 'SPCB', 10),
  ('environment', 'Ministry of Environment, Forest & Climate Change', 'MoEFCC', 12),
  ('factories', 'Directorate of Factories & Boilers', 'DFB', 6),
  ('labour', 'Department of Labour & Employment', 'DLE', 4),
  ('electricity', 'State Electricity Distribution Board', 'SEDB', 5),
  ('water', 'State Water Supply & Sewerage Board', 'WSB', 5),
  ('local-body', 'Municipal Corporation (Urban Local Body)', 'ULB', 4),
  ('idc', 'State Industrial Development Corporation', 'SIDC', 8),
  ('forest', 'Department of Forests & Wildlife', 'DFW', 10)
on conflict (id) do nothing;

-- 2. User profiles linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text,
  role text not null default 'business' check (role in ('business', 'officer')),
  business_type text check (business_type in ('Incorporated Company', 'LLP', 'Sole Proprietorship')),
  ministry_id text references public.ministries(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_ministry_id on public.profiles(ministry_id);

-- Public sign-ups ALWAYS receive role = 'business' (never trust raw_user_meta_data for privilege escalation).
-- Ministry Officer accounts are promoted explicitly by an admin via SQL/service role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role, business_type)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    'business',
    case
      when new.raw_user_meta_data ->> 'business_type' in ('Incorporated Company', 'LLP', 'Sole Proprietorship')
        then new.raw_user_meta_data ->> 'business_type'
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Business Onboarding Profiles (Phase 2)
create table if not exists public.business_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  company_name text not null,
  sector text not null,
  address text not null,
  investment text not null,
  land_details text not null,
  workforce text not null,
  updated_at timestamptz not null default now()
);

-- 4. Secure Document Vault (Phase 2)
create table if not exists public.vault_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  doc_key text not null,
  title text not null,
  category text not null,
  file_name text not null,
  storage_path text,
  status text not null check (status in ('Verified', 'Expired')),
  reason text not null default '',
  verified_at timestamptz not null default now(),
  unique (user_id, doc_key)
);

create index if not exists idx_vault_documents_user_id on public.vault_documents(user_id);

-- 5. Registered Industrial Applications
create table if not exists public.applications (
  id text primary key,
  owner_id uuid references public.profiles(id) on delete set null,
  owner_email text not null,
  company_name text not null,
  sector text not null,
  investment text not null default '',
  land_area text not null default '',
  workforce text not null default '',
  payment_ref text not null default '',
  submitted_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_applications_owner_id on public.applications(owner_id);
create index if not exists idx_applications_created_at on public.applications(created_at desc);

-- 6. Sequential Ministry Approvals per Application
create table if not exists public.application_approvals (
  id uuid primary key default gen_random_uuid(),
  application_id text not null references public.applications(id) on delete cascade,
  ministry_id text not null references public.ministries(id),
  step_order integer not null,
  status text not null check (status in ('Pending', 'Approved', 'Query', 'Rejected')) default 'Pending',
  note text not null default '',
  business_reply text not null default '',
  days_waiting integer not null default 0,
  certificate_no text,
  renewal_date date,
  updated_at timestamptz not null default now(),
  unique (application_id, ministry_id)
);

create index if not exists idx_approvals_application_id on public.application_approvals(application_id);
create index if not exists idx_approvals_ministry_id on public.application_approvals(ministry_id);

-- 7. Live Notifications & Reminders
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  application_id text references public.applications(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null check (type in ('info', 'approved', 'query', 'rejected')) default 'info',
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications(user_id);
create index if not exists idx_notifications_application_id on public.notifications(application_id);
create index if not exists idx_notifications_created_at on public.notifications(created_at desc);

-- Enable Row Level Security (RLS) on every exposed table
alter table public.ministries enable row level security;
alter table public.profiles enable row level security;
alter table public.business_profiles enable row level security;
alter table public.vault_documents enable row level security;
alter table public.applications enable row level security;
alter table public.application_approvals enable row level security;
alter table public.notifications enable row level security;

-- Public Dashboard Read Policies (anon + authenticated)
drop policy if exists "Public can read ministries" on public.ministries;
create policy "Public can read ministries"
  on public.ministries for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read applications" on public.applications;
create policy "Public can read applications"
  on public.applications for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read application approvals" on public.application_approvals;
create policy "Public can read application approvals"
  on public.application_approvals for select
  to anon, authenticated
  using (true);

-- Profiles Policies (prevent self-escalation of role or ministry_id)
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
    and ministry_id is not distinct from (select p.ministry_id from public.profiles p where p.id = (select auth.uid()))
  );

-- Business Onboarding Profile Policies
drop policy if exists "Users manage own business profile" on public.business_profiles;
create policy "Users manage own business profile"
  on public.business_profiles for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Vault Document Policies
drop policy if exists "Users manage own vault documents" on public.vault_documents;
create policy "Users manage own vault documents"
  on public.vault_documents for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Officers read applicant vault documents" on public.vault_documents;
create policy "Officers read applicant vault documents"
  on public.vault_documents for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      join public.applications a on a.owner_id = vault_documents.user_id
      join public.application_approvals aa on aa.application_id = a.id
      where p.id = (select auth.uid())
        and p.role = 'officer'
        and p.ministry_id = aa.ministry_id
    )
  );

-- Applications Insert Policy
drop policy if exists "Authenticated users insert own applications" on public.applications;
create policy "Authenticated users insert own applications"
  on public.applications for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- Application Approvals Insert Policy (when owner submits their application)
drop policy if exists "Owners insert initial approval steps" on public.application_approvals;
create policy "Owners insert initial approval steps"
  on public.application_approvals for insert
  to authenticated
  with check (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.owner_id = (select auth.uid())
    )
  );

-- Application Approvals Update Policy:
-- 1) Ministry Officer acting on their assigned ministry
-- 2) Application Owner replying to a Query or resubmitting after Rejection
drop policy if exists "Officers and owners update approval steps" on public.application_approvals;
create policy "Officers and owners update approval steps"
  on public.application_approvals for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'officer' and p.ministry_id = ministry_id
    )
    or exists (
      select 1 from public.applications a
      where a.id = application_id and a.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'officer' and p.ministry_id = ministry_id
    )
    or exists (
      select 1 from public.applications a
      where a.id = application_id and a.owner_id = (select auth.uid())
    )
  );

-- Notifications Policies
drop policy if exists "Authenticated read notifications" on public.notifications;
create policy "Authenticated read notifications"
  on public.notifications for select
  to authenticated
  using (user_id is null or user_id = (select auth.uid()));

drop policy if exists "Authenticated insert notifications" on public.notifications;
create policy "Authenticated insert notifications"
  on public.notifications for insert
  to authenticated
  with check (user_id is null or user_id = (select auth.uid()) or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'officer'
  ));

-- Explicit grants for Data API exposure
grant select on public.ministries, public.applications, public.application_approvals to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.business_profiles, public.vault_documents to authenticated;
grant insert on public.applications, public.application_approvals to authenticated;
grant update on public.application_approvals to authenticated;
grant select, insert on public.notifications to authenticated;

-- Enable Realtime on live tables
do $$
begin
  alter publication supabase_realtime add table public.applications;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.application_approvals;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

-- Private Storage Bucket for Document Vault uploads (INSERT + SELECT + UPDATE for upsert)
insert into storage.buckets (id, name, public)
values ('vault-docs', 'vault-docs', false)
on conflict (id) do nothing;

drop policy if exists "Users upload own vault files" on storage.objects;
create policy "Users upload own vault files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'vault-docs' and (select auth.uid())::text = (storage.foldername(name))[1]);

drop policy if exists "Users read own vault files" on storage.objects;
create policy "Users read own vault files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'vault-docs' and (select auth.uid())::text = (storage.foldername(name))[1]);

drop policy if exists "Users update own vault files" on storage.objects;
create policy "Users update own vault files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'vault-docs' and (select auth.uid())::text = (storage.foldername(name))[1])
  with check (bucket_id = 'vault-docs' and (select auth.uid())::text = (storage.foldername(name))[1]);

drop policy if exists "Officers read applicant vault files" on storage.objects;
create policy "Officers read applicant vault files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vault-docs'
    and exists (
      select 1
      from public.profiles p
      join public.applications a on a.owner_id::text = (storage.foldername(name))[1]
      join public.application_approvals aa on aa.application_id = a.id
      where p.id = (select auth.uid())
        and p.role = 'officer'
        and p.ministry_id = aa.ministry_id
    )
  );
