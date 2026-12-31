-- ============================================================================
-- ATHAR (أثر) — Migration 0004: Row Level Security (RLS) & Role Policies
-- ============================================================================

-- Enable RLS on ALL public tables
alter table public.currencies enable row level security;
alter table public.countries enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.addresses enable row level security;
alter table public.brands enable row level security;
alter table public.fragrance_families enable row level security;
alter table public.fragrance_notes enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_notes enable row level security;
alter table public.product_category_relations enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.reviews enable row level security;
alter table public.editorial_stories enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- ---------------------------------------------------------------------------
-- Reference Config: currencies & countries
-- ---------------------------------------------------------------------------
create policy "currencies_public_read" on public.currencies
  for select using (is_active = true or public.is_staff());
create policy "currencies_admin_write" on public.currencies
  for all using (public.has_any_role(array['admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['admin','super_admin']::public.app_role[]));

create policy "countries_public_read" on public.countries
  for select using (is_active = true or public.is_staff());
create policy "countries_admin_write" on public.countries
  for all using (public.has_any_role(array['admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['admin','super_admin']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Identity: profiles, user_roles, addresses
-- ---------------------------------------------------------------------------
create policy "profiles_self_or_staff_read" on public.profiles
  for select using (
    auth.uid() = id
    or public.has_any_role(array['support','order_manager','admin','super_admin']::public.app_role[])
  );
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);
create policy "profiles_admin_update" on public.profiles
  for update using (public.has_any_role(array['admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['admin','super_admin']::public.app_role[]));

create policy "user_roles_self_or_admin_read" on public.user_roles
  for select using (
    auth.uid() = user_id
    or public.has_any_role(array['admin','super_admin']::public.app_role[])
  );
create policy "user_roles_super_admin_write" on public.user_roles
  for all using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

create policy "addresses_owner_all" on public.addresses
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "addresses_staff_read" on public.addresses
  for select using (
    public.has_any_role(array['support','order_manager','admin','super_admin']::public.app_role[])
  );

-- ---------------------------------------------------------------------------
-- Public Catalog Read / Staff Write
-- ---------------------------------------------------------------------------
create policy "brands_public_read" on public.brands
  for select using ((is_active = true and deleted_at is null) or public.is_staff());
create policy "brands_staff_write" on public.brands
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "families_public_read" on public.fragrance_families
  for select using (true);
create policy "families_staff_write" on public.fragrance_families
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "notes_public_read" on public.fragrance_notes
  for select using (true);
create policy "notes_staff_write" on public.fragrance_notes
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "categories_public_read" on public.product_categories
  for select using (is_active = true or public.is_staff());
create policy "categories_staff_write" on public.product_categories
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "products_public_read" on public.products
  for select using ((status = 'active' and deleted_at is null) or public.is_staff());
create policy "products_staff_write" on public.products
  for all using (public.has_any_role(array['content_editor','inventory_manager','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','inventory_manager','admin','super_admin']::public.app_role[]));

create policy "variants_public_read" on public.product_variants
  for select using ((is_active = true and deleted_at is null) or public.is_staff());
create policy "variants_staff_write" on public.product_variants
  for all using (public.has_any_role(array['inventory_manager','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['inventory_manager','admin','super_admin']::public.app_role[]));

create policy "images_public_read" on public.product_images
  for select using (true);
create policy "images_staff_write" on public.product_images
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "product_notes_public_read" on public.product_notes
  for select using (true);
create policy "product_notes_staff_write" on public.product_notes
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "pcr_public_read" on public.product_category_relations
  for select using (true);
create policy "pcr_staff_write" on public.product_category_relations
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Inventory
-- ---------------------------------------------------------------------------
create policy "inventory_public_read" on public.inventory
  for select using (true);
create policy "inventory_staff_write" on public.inventory
  for all using (public.has_any_role(array['inventory_manager','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['inventory_manager','admin','super_admin']::public.app_role[]));

create policy "inv_movements_staff_read" on public.inventory_movements
  for select using (public.has_any_role(array['inventory_manager','order_manager','admin','super_admin']::public.app_role[]));
create policy "inv_movements_staff_insert" on public.inventory_movements
  for insert with check (public.has_any_role(array['inventory_manager','order_manager','admin','super_admin']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Carts & Wishlists
-- ---------------------------------------------------------------------------
create policy "carts_owner_all" on public.carts
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "cart_items_owner_all" on public.cart_items
  for all using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  );

create policy "wishlists_owner_all" on public.wishlists
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "wishlist_items_owner_all" on public.wishlist_items
  for all using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Orders, Payments, Shipments & Coupons (Strict — server writes for checkout)
-- ---------------------------------------------------------------------------
create policy "orders_owner_or_staff_read" on public.orders
  for select using (
    auth.uid() = user_id
    or public.has_any_role(array['support','order_manager','admin','super_admin']::public.app_role[])
  );
create policy "orders_staff_update" on public.orders
  for update using (public.has_any_role(array['order_manager','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['order_manager','admin','super_admin']::public.app_role[]));

create policy "order_items_owner_or_staff_read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = auth.uid()
          or public.has_any_role(array['support','order_manager','admin','super_admin']::public.app_role[])
        )
    )
  );

create policy "payments_owner_or_staff_read" on public.payments
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = auth.uid()
          or public.has_any_role(array['order_manager','admin','super_admin']::public.app_role[])
        )
    )
  );

create policy "shipments_owner_or_staff_read" on public.shipments
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          o.user_id = auth.uid()
          or public.has_any_role(array['support','order_manager','admin','super_admin']::public.app_role[])
        )
    )
  );
create policy "shipments_staff_write" on public.shipments
  for all using (public.has_any_role(array['order_manager','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['order_manager','admin','super_admin']::public.app_role[]));

-- Coupons are NOT publicly enumerable; validate server-side only
create policy "coupons_admin_all" on public.coupons
  for all using (public.has_any_role(array['admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['admin','super_admin']::public.app_role[]));

create policy "coupon_redemptions_admin_read" on public.coupon_redemptions
  for select using (public.has_any_role(array['admin','super_admin','order_manager']::public.app_role[]));

-- ---------------------------------------------------------------------------
-- Reviews, Editorial Content, Notifications & Audit Logs
-- ---------------------------------------------------------------------------
create policy "reviews_public_approved_or_owner" on public.reviews
  for select using (
    status = 'approved'
    or auth.uid() = user_id
    or public.has_any_role(array['support','admin','super_admin']::public.app_role[])
  );
create policy "reviews_owner_insert" on public.reviews
  for insert with check (auth.uid() = user_id);
create policy "reviews_owner_update_pending" on public.reviews
  for update using (auth.uid() = user_id and status = 'pending')
  with check (auth.uid() = user_id and status = 'pending');
create policy "reviews_admin_moderate" on public.reviews
  for update using (public.has_any_role(array['support','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['support','admin','super_admin']::public.app_role[]));

create policy "stories_public_read" on public.editorial_stories
  for select using (is_published = true or public.is_staff());
create policy "stories_staff_write" on public.editorial_stories
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "homepage_sections_public_read" on public.homepage_sections
  for select using (is_active = true or public.is_staff());
create policy "homepage_sections_staff_write" on public.homepage_sections
  for all using (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[]));

create policy "notifications_owner_read_update" on public.notifications
  for select using (auth.uid() = user_id);
create policy "notifications_owner_mark_read" on public.notifications
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "audit_logs_admin_read" on public.audit_logs
  for select using (public.has_any_role(array['admin','super_admin']::public.app_role[]));