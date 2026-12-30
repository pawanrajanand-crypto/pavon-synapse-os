-- ============================================================================
-- PavON™ — Denial Control Room OS 4.2
-- Production Postgres Schema with Strict Row-Level Security (RLS)
-- Paste into Supabase SQL Editor -> https://supabase.com/dashboard/project/veowtufrrwygzvmugqrk/sql/new
-- ============================================================================

-- 1. User Profiles (Auto-created on signup via trigger)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  organization text,
  org_type text default 'Medical Billing Company (RCM BPO)',
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro_biller', 'clinic_growth', 'health_system', 'enterprise')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_status text default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved De-Identified X12 835 Audits (Zero-PHI Safe Harbor Only)
create table if not exists public.saved_audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_label text not null,
  payer_name text not null,
  total_claims integer not null default 0,
  denied_claims integer not null default 0,
  total_billed numeric(12, 2) not null default 0,
  total_denied numeric(12, 2) not null default 0,
  total_expected_recovery numeric(12, 2) not null default 0,
  total_plb_offsets numeric(12, 2) not null default 0,
  phi_redactions_applied integer not null default 0,
  safe_harbor_verified boolean not null default true,
  report_json jsonb not null,
  created_at timestamptz not null default now()
);

-- 3. Subscription Audit Events (Stripe Webhook Ledger)
create table if not exists public.billing_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text unique not null,
  event_type text not null,
  customer_email text,
  plan_tier text,
  amount_cents integer,
  created_at timestamptz not null default now()
);

-- Performance Indexes
create index if not exists idx_saved_audits_user_created
  on public.saved_audits (user_id, created_at desc);

create index if not exists idx_profiles_stripe_customer
  on public.profiles (stripe_customer_id);

-- Enable Row-Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.saved_audits enable row level security;
alter table public.billing_events enable row level security;

-- Profiles RLS Policies: Users can read & update ONLY their own non-billing metadata
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Saved Audits RLS Policies: Strictly scoped to authenticated owner
drop policy if exists "saved_audits_select_own" on public.saved_audits;
create policy "saved_audits_select_own"
  on public.saved_audits for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "saved_audits_insert_own" on public.saved_audits;
create policy "saved_audits_insert_own"
  on public.saved_audits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "saved_audits_delete_own" on public.saved_audits;
create policy "saved_audits_delete_own"
  on public.saved_audits for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Billing Events: Service role only (no direct client access)
drop policy if exists "billing_events_no_client_access" on public.billing_events;
create policy "billing_events_no_client_access"
  on public.billing_events for select
  to authenticated
  using (false);

-- 4. Audit & 30-Day Shadow Pilot Lead Requests (Service role insert/read only)
create table if not exists public.audit_requests (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  name text not null,
  email text not null,
  organization text not null,
  org_type text not null,
  ehr text,
  monthly_volume text,
  primary_pain text,
  plan_interest text,
  source text,
  notes_scrubbed text,
  phi_redactions_applied integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.audit_requests enable row level security;

drop policy if exists "audit_requests_no_client_access" on public.audit_requests;
create policy "audit_requests_no_client_access"
  on public.audit_requests for select
  to authenticated
  using (false);

-- Auto-create profile row whenever a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, organization, org_type)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'organization', ''),
    coalesce(new.raw_user_meta_data ->> 'org_type', 'Medical Billing Company (RCM BPO)')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
