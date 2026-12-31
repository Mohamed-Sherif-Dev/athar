-- ============================================================================
-- ATHAR (أثر) — Migration 0006: Supabase Storage Bucket for Product Images
-- ============================================================================

-- 1. Create public-read bucket with strict size & MIME type limits
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB max per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

-- 2. Storage RLS Policies on storage.objects
drop policy if exists "product_images_bucket_public_read" on storage.objects;
create policy "product_images_bucket_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_bucket_staff_insert" on storage.objects;
create policy "product_images_bucket_staff_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[])
  );

drop policy if exists "product_images_bucket_staff_update" on storage.objects;
create policy "product_images_bucket_staff_update"
  on storage.objects for update
  using (
    bucket_id = 'product-images'
    and public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[])
  )
  with check (
    bucket_id = 'product-images'
    and public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[])
  );

drop policy if exists "product_images_bucket_staff_delete" on storage.objects;
create policy "product_images_bucket_staff_delete"
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and public.has_any_role(array['content_editor','admin','super_admin']::public.app_role[])
  );

-- 3. Ensure authenticated staff can manage catalog & inventory rows (RLS still enforces role)
grant insert, update, delete on table
  public.brands,
  public.products,
  public.product_variants,
  public.product_images,
  public.product_notes,
  public.product_category_relations,
  public.inventory,
  public.inventory_movements,
  public.editorial_stories,
  public.homepage_sections
to authenticated;