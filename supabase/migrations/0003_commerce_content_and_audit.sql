-- ============================================================================
-- ATHAR (أثر) — Migration 0003: Commerce, Content, Notifications & Audit Logs
-- ============================================================================

-- 1. Commerce Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum (
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'returned'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type public.payment_status as enum (
      'pending',
      'authorized',
      'paid',
      'failed',
      'refunded',
      'partially_refunded'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'shipment_status') then
    create type public.shipment_status as enum (
      'pending',
      'label_created',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'failed',
      'returned'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'discount_type') then
    create type public.discount_type as enum ('percentage', 'fixed_sar');
  end if;

  if not exists (select 1 from pg_type where typname = 'review_status') then
    create type public.review_status as enum ('pending', 'approved', 'rejected', 'flagged');
  end if;
end $$;

-- 2. Carts & Cart Items
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_token text unique,
  currency_code char(3) not null default 'SAR' references public.currencies(code),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (user_id is not null or session_token is not null)
);

create index if not exists idx_carts_user on public.carts (user_id);

drop trigger if exists trg_carts_updated_at on public.carts;
create trigger trg_carts_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity integer not null check (quantity > 0 and quantity <= 20),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (cart_id, variant_id)
);

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

-- 3. Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  description_ar text,
  description_en text,
  discount_type public.discount_type not null,
  discount_value numeric(12, 3) not null check (discount_value > 0),
  min_order_sar numeric(12, 3) not null default 0 check (min_order_sar >= 0),
  max_discount_sar numeric(12, 3) check (max_discount_sar is null or max_discount_sar > 0),
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  usage_count integer not null default 0 check (usage_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists idx_coupons_code_upper on public.coupons (upper(code));

drop trigger if exists trg_coupons_updated_at on public.coupons;
create trigger trg_coupons_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

-- 4. Orders (All monetary values computed server-side & snapshotted)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_email text not null,
  customer_phone text not null,
  country_code char(2) not null references public.countries(code),
  currency_code char(3) not null references public.currencies(code),
  exchange_rate_from_sar numeric(12, 6) not null check (exchange_rate_from_sar > 0),
  subtotal_sar numeric(12, 3) not null check (subtotal_sar >= 0),
  discount_sar numeric(12, 3) not null default 0 check (discount_sar >= 0),
  shipping_sar numeric(12, 3) not null default 0 check (shipping_sar >= 0),
  tax_sar numeric(12, 3) not null default 0 check (tax_sar >= 0),
  total_sar numeric(12, 3) not null check (total_sar >= 0),
  total_in_currency numeric(12, 3) not null check (total_in_currency >= 0),
  coupon_id uuid references public.coupons(id) on delete set null,
  coupon_code_snapshot text,
  status public.order_status not null default 'pending',
  shipping_address_snapshot jsonb not null,
  notes text,
  idempotency_key text unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_orders_user on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status on public.orders (status, created_at desc);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 5. Order Items (Immutable Snapshot protecting order history)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  sku_snapshot text not null,
  brand_name_ar_snapshot text not null,
  brand_name_en_snapshot text not null,
  product_name_ar_snapshot text not null,
  product_name_en_snapshot text not null,
  variant_label_ar_snapshot text not null,
  variant_label_en_snapshot text not null,
  unit_price_sar numeric(12, 3) not null check (unit_price_sar >= 0),
  quantity integer not null check (quantity > 0),
  line_total_sar numeric(12, 3) not null check (line_total_sar >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_order_items_order on public.order_items (order_id);

-- 6. Coupon Redemptions
create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  discount_applied_sar numeric(12, 3) not null check (discount_applied_sar >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (coupon_id, order_id)
);

-- 7. Payments (Provider Abstraction — NEVER stores card numbers or CVV)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  provider_reference text,
  payment_method text,
  currency_code char(3) not null references public.currencies(code),
  amount numeric(12, 3) not null check (amount >= 0),
  status public.payment_status not null default 'pending',
  idempotency_key text unique,
  raw_metadata jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_payments_order on public.payments (order_id);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- 8. Shipments (Provider Abstraction)
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  service_level text,
  tracking_number text,
  tracking_url text,
  status public.shipment_status not null default 'pending',
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_shipments_order on public.shipments (order_id);
create index if not exists idx_shipments_tracking on public.shipments (tracking_number);

drop trigger if exists trg_shipments_updated_at on public.shipments;
create trigger trg_shipments_updated_at
  before update on public.shipments
  for each row execute function public.set_updated_at();

-- 9. Wishlists
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.wishlist_items (
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (wishlist_id, product_id)
);

-- 10. Product Reviews (Moderated)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  title text,
  body text,
  is_verified_purchase boolean not null default false,
  status public.review_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (product_id, user_id)
);

create index if not exists idx_reviews_product_status on public.reviews (product_id, status);

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- 11. Editorial Stories (Journal)
create table if not exists public.editorial_stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_ar text not null,
  title_en text not null,
  excerpt_ar text not null,
  excerpt_en text not null,
  content_ar text not null,
  content_en text not null,
  cover_image_url text,
  category_ar text,
  category_en text,
  reading_time_minutes smallint not null default 4,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_stories_updated_at on public.editorial_stories;
create trigger trg_stories_updated_at
  before update on public.editorial_stories
  for each row execute function public.set_updated_at();

-- 12. Homepage Sections (CMS-controlled editorial layout)
create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  section_type text not null,
  title_ar text,
  title_en text,
  subtitle_ar text,
  subtitle_en text,
  payload jsonb not null default '{}'::jsonb,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

-- 13. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title_ar text not null,
  title_en text not null,
  message_ar text not null,
  message_en text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_read on public.notifications (user_id, is_read, created_at desc);

-- 14. Audit Logs (Immutable Admin Operations Trail)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_entity on public.audit_logs (entity_type, entity_id, created_at desc);