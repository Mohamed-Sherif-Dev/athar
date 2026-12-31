-- ============================================================================
-- ATHAR (أثر) — Migration 0005: Least-Privilege PostgreSQL Grants
-- RLS policies from 0004 still strictly control row-level access.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Helper functions used inside RLS policies
grant execute on function public.has_role(public.app_role) to anon, authenticated;
grant execute on function public.has_any_role(public.app_role[]) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- Public read access for storefront catalog & published content (RLS filters active rows)
grant select on table
  public.currencies,
  public.countries,
  public.brands,
  public.fragrance_families,
  public.fragrance_notes,
  public.product_categories,
  public.products,
  public.product_variants,
  public.product_images,
  public.product_notes,
  public.product_category_relations,
  public.inventory,
  public.reviews,
  public.editorial_stories,
  public.homepage_sections
to anon, authenticated;

-- Authenticated user-scoped tables (RLS enforces auth.uid() ownership)
grant select, update on table public.profiles to authenticated;
grant select on table public.user_roles to authenticated;
grant select, insert, update, delete on table
  public.addresses,
  public.carts,
  public.cart_items,
  public.wishlists,
  public.wishlist_items
to authenticated;
grant select, insert, update on table public.reviews to authenticated;
grant select, update on table public.notifications to authenticated;

-- Order & fulfillment read access (RLS enforces owner or authorized staff)
grant select on table
  public.orders,
  public.order_items,
  public.payments,
  public.shipments
to authenticated;