-- ============================================================================
-- ATHAR (أثر) — Migration 0001: Core Config, Identity, Roles & Addresses
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2. Application Roles Enum
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum (
      'customer',
      'support',
      'content_editor',
      'inventory_manager',
      'order_manager',
      'admin',
      'super_admin'
    );
  end if;
end $$;

-- 3. Currencies (SAR is internal base currency; supports 2 or 3 decimals)
create table if not exists public.currencies (
  code char(3) primary key,
  name_ar text not null,
  name_en text not null,
  symbol_ar text not null,
  symbol_en text not null,
  decimals smallint not null check (decimals in (2, 3)),
  rate_from_sar numeric(12, 6) not null check (rate_from_sar > 0),
  is_base boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Enforce exactly one base currency
create unique index if not exists idx_currencies_single_base
  on public.currencies (is_base)
  where is_base = true;

drop trigger if exists trg_currencies_updated_at on public.currencies;
create trigger trg_currencies_updated_at
  before update on public.currencies
  for each row execute function public.set_updated_at();

-- 4. Countries (GCC primary markets)
create table if not exists public.countries (
  code char(2) primary key,
  name_ar text not null,
  name_en text not null,
  currency_code char(3) not null references public.currencies(code),
  calling_code text not null,
  vat_rate numeric(5, 2) not null default 0.00 check (vat_rate >= 0 and vat_rate <= 100),
  is_active boolean not null default true,
  sort_order smallint not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_countries_active_sort
  on public.countries (is_active, sort_order);

drop trigger if exists trg_countries_updated_at on public.countries;
create trigger trg_countries_updated_at
  before update on public.countries
  for each row execute function public.set_updated_at();

-- 5. User Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  phone text,
  preferred_locale text not null default 'ar' check (preferred_locale in ('ar', 'en')),
  preferred_country char(2) references public.countries(code),
  preferred_currency char(3) references public.currencies(code),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists idx_profiles_email_lower
  on public.profiles (lower(email));

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 6. User Roles (Role-Based Access Control)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, role)
);

create index if not exists idx_user_roles_user_id on public.user_roles (user_id);

-- 7. Security Helper Functions for RLS
create or replace function public.has_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = required_role
  );
$$;

create or replace function public.has_any_role(required_roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = any(required_roles)
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role(
    array[
      'support',
      'content_editor',
      'inventory_manager',
      'order_manager',
      'admin',
      'super_admin'
    ]::public.app_role[]
  );
$$;

-- 8. Auto-create Profile & default 'customer' role on Auth signup
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 9. Customer Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  country_code char(2) not null references public.countries(code),
  city text not null,
  district text,
  street_line text not null,
  building text,
  postal_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_addresses_user_id on public.addresses (user_id);

drop trigger if exists trg_addresses_updated_at on public.addresses;
create trigger trg_addresses_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();