-- ============================================================================
-- ATHAR (أثر) — Migration 0002: Catalog, Fragrance Profile & Inventory
-- ============================================================================

-- 1. Catalog Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'product_gender') then
    create type public.product_gender as enum ('men', 'women', 'unisex');
  end if;

  if not exists (select 1 from pg_type where typname = 'fragrance_concentration') then
    create type public.fragrance_concentration as enum ('EDT', 'EDP', 'Parfum', 'Extrait', 'Oil');
  end if;

  if not exists (select 1 from pg_type where typname = 'note_position') then
    create type public.note_position as enum ('top', 'heart', 'base');
  end if;

  if not exists (select 1 from pg_type where typname = 'fragrance_origin_style') then
    create type public.fragrance_origin_style as enum ('oriental', 'western', 'fusion');
  end if;

  if not exists (select 1 from pg_type where typname = 'product_status') then
    create type public.product_status as enum ('draft', 'active', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'product_image_type') then
    create type public.product_image_type as enum ('editorial', 'bottle', 'packaging', 'lifestyle', 'detail');
  end if;

  if not exists (select 1 from pg_type where typname = 'stock_movement_type') then
    create type public.stock_movement_type as enum (
      'purchase',
      'sale',
      'return',
      'adjustment',
      'reserved',
      'released'
    );
  end if;
end $$;

-- 2. Brands (Houses)
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  short_bio_ar text,
  short_bio_en text,
  story_ar text,
  story_en text,
  origin_country_ar text,
  origin_country_en text,
  founded_year smallint check (founded_year is null or (founded_year >= 1500 and founded_year <= 2100)),
  logo_url text,
  hero_image_url text,
  is_niche boolean not null default false,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_brands_active on public.brands (is_active, sort_order) where deleted_at is null;

drop trigger if exists trg_brands_updated_at on public.brands;
create trigger trg_brands_updated_at
  before update on public.brands
  for each row execute function public.set_updated_at();

-- 3. Fragrance Families
create table if not exists public.fragrance_families (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  accent_hex char(7) not null default '#9E6240',
  image_url text,
  sort_order smallint not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

-- 4. Fragrance Notes
create table if not exists public.fragrance_notes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  note_group text,
  created_at timestamptz not null default timezone('utc', now())
);

-- 5. Product Categories / Collections
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  hero_image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order smallint not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_categories_updated_at on public.product_categories;
create trigger trg_categories_updated_at
  before update on public.product_categories
  for each row execute function public.set_updated_at();

-- 6. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  primary_family_id uuid references public.fragrance_families(id) on delete set null,
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  short_description_ar text not null,
  short_description_en text not null,
  description_ar text not null,
  description_en text not null,
  character_ar text,
  character_en text,
  occasion_ar text,
  occasion_en text,
  season_ar text,
  season_en text,
  gender public.product_gender not null default 'unisex',
  concentration public.fragrance_concentration not null default 'EDP',
  origin_style public.fragrance_origin_style not null default 'fusion',
  intensity smallint check (intensity is null or (intensity between 1 and 5)),
  longevity smallint check (longevity is null or (longevity between 1 and 5)),
  is_niche boolean not null default false,
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_gift_set boolean not null default false,
  is_demo boolean not null default false,
  supplier_reference text,
  status public.product_status not null default 'draft',
  seo_title_ar text,
  seo_title_en text,
  seo_description_ar text,
  seo_description_en text,
  rating_avg numeric(3, 2) not null default 0.00 check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_products_brand on public.products (brand_id) where deleted_at is null;
create index if not exists idx_products_family on public.products (primary_family_id) where deleted_at is null;
create index if not exists idx_products_status_active on public.products (status, is_featured, is_best_seller, is_new_arrival) where deleted_at is null;
create index if not exists idx_products_gender_style on public.products (gender, origin_style, concentration) where deleted_at is null;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 7. Product Variants (Sizes / Prices in SAR base currency)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  sku text not null unique,
  barcode text,
  volume_ml integer not null check (volume_ml > 0),
  label_ar text not null,
  label_en text not null,
  price_sar numeric(12, 3) not null check (price_sar >= 0),
  compare_at_sar numeric(12, 3) check (compare_at_sar is null or compare_at_sar > price_sar),
  is_default boolean not null default false,
  is_active boolean not null default true,
  sort_order smallint not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_variants_product on public.product_variants (product_id) where deleted_at is null;
create index if not exists idx_variants_price on public.product_variants (price_sar) where deleted_at is null and is_active = true;

drop trigger if exists trg_variants_updated_at on public.product_variants;
create trigger trg_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- 8. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  url text not null,
  alt_ar text not null,
  alt_en text not null,
  image_type public.product_image_type not null default 'editorial',
  sort_order smallint not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_product_images_product on public.product_images (product_id, sort_order);

-- 9. Product Fragrance Notes (Pyramid: top / heart / base)
create table if not exists public.product_notes (
  product_id uuid not null references public.products(id) on delete cascade,
  note_id uuid not null references public.fragrance_notes(id) on delete restrict,
  position public.note_position not null,
  sort_order smallint not null default 0,
  primary key (product_id, note_id, position)
);

create index if not exists idx_product_notes_note on public.product_notes (note_id);

-- 10. Product Categories Join Table
create table if not exists public.product_category_relations (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.product_categories(id) on delete cascade,
  primary key (product_id, category_id)
);

create index if not exists idx_pcr_category on public.product_category_relations (category_id);

-- 11. Inventory (1:1 per Variant)
create table if not exists public.inventory (
  variant_id uuid primary key references public.product_variants(id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  check (quantity_reserved <= quantity_on_hand)
);

drop trigger if exists trg_inventory_updated_at on public.inventory;
create trigger trg_inventory_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- 12. Inventory Movements (Immutable Audit Ledger)
create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  movement_type public.stock_movement_type not null,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text,
  reference_type text,
  reference_id uuid,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_inv_movements_variant on public.inventory_movements (variant_id, created_at desc);