import { createClient } from "@/lib/supabase/server";
import type {
  BrandRecord,
  CatalogSummaryStats,
  FragranceConcentration,
  FragranceFamilyRecord,
  FragranceOriginStyle,
  ProductCardRecord,
  ProductGender,
  ProductVariantSummary,
} from "@/types/catalog";

interface RawVariantRow {
  readonly id: string;
  readonly sku: string;
  readonly volume_ml: number;
  readonly label_ar: string;
  readonly label_en: string;
  readonly price_sar: number | string;
  readonly compare_at_sar: number | string | null;
  readonly is_default: boolean;
}

interface RawImageRow {
  readonly url: string;
  readonly is_primary: boolean;
  readonly sort_order: number;
}

interface RawProductRow {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly short_description_ar: string;
  readonly short_description_en: string;
  readonly gender: ProductGender;
  readonly concentration: FragranceConcentration;
  readonly origin_style: FragranceOriginStyle;
  readonly is_niche: boolean;
  readonly is_featured: boolean;
  readonly is_best_seller: boolean;
  readonly is_new_arrival: boolean;
  readonly is_gift_set: boolean;
  readonly is_demo: boolean;
  readonly rating_avg: number | string;
  readonly rating_count: number;
  readonly brand:
    | Pick<BrandRecord, "id" | "slug" | "name_ar" | "name_en">
    | null;
  readonly family: FragranceFamilyRecord | null;
  readonly variants: readonly RawVariantRow[] | null;
  readonly images: readonly RawImageRow[] | null;
}

function mapVariant(raw: RawVariantRow): ProductVariantSummary {
  return {
    id: raw.id,
    sku: raw.sku,
    volume_ml: raw.volume_ml,
    label_ar: raw.label_ar,
    label_en: raw.label_en,
    price_sar: Number(raw.price_sar),
    compare_at_sar:
      raw.compare_at_sar === null ? null : Number(raw.compare_at_sar),
    is_default: raw.is_default,
  };
}

function resolvePrimaryImage(
  images: readonly RawImageRow[] | null,
): string | null {
  if (!images || images.length === 0) return null;
  const primary = images.find((img) => img.is_primary);
  if (primary) return primary.url;
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  return sorted[0]?.url ?? null;
}

export async function getCatalogSummaryStats(): Promise<CatalogSummaryStats> {
  const supabase = await createClient();

  const [brandsRes, productsRes, variantsRes, lowStockRes] = await Promise.all([
    supabase
      .from("brands")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("is_active", true),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("status", "active"),
    supabase
      .from("product_variants")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("is_active", true),
    supabase
      .from("inventory")
      .select("variant_id", { count: "exact", head: true })
      .lte("quantity_on_hand", 5),
  ]);

  return {
    brandsCount: brandsRes.count ?? 0,
    productsCount: productsRes.count ?? 0,
    variantsCount: variantsRes.count ?? 0,
    lowStockCount: lowStockRes.count ?? 0,
  };
}

export async function getActiveBrands(): Promise<readonly BrandRecord[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("brands")
    .select(
      "id, slug, name_ar, name_en, short_bio_ar, short_bio_en, origin_country_ar, origin_country_en, founded_year, logo_url, hero_image_url, is_niche, is_featured, is_demo",
    )
    .is("deleted_at", null)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to load brands: ${error.message}`);
  }

  return (data ?? []) as readonly BrandRecord[];
}

export async function getActiveProducts(
  limit = 18,
): Promise<readonly ProductCardRecord[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      slug,
      name_ar,
      name_en,
      short_description_ar,
      short_description_en,
      gender,
      concentration,
      origin_style,
      is_niche,
      is_featured,
      is_best_seller,
      is_new_arrival,
      is_gift_set,
      is_demo,
      rating_avg,
      rating_count,
      brand:brands!products_brand_id_fkey ( id, slug, name_ar, name_en ),
      family:fragrance_families!products_primary_family_id_fkey ( id, slug, name_ar, name_en, accent_hex ),
      variants:product_variants ( id, sku, volume_ml, label_ar, label_en, price_sar, compare_at_sar, is_default ),
      images:product_images ( url, is_primary, sort_order )
      `,
    )
    .is("deleted_at", null)
    .eq("status", "active")
    .order("is_featured", { ascending: false })
    .order("rating_avg", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as readonly RawProductRow[];

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name_ar: row.name_ar,
    name_en: row.name_en,
    short_description_ar: row.short_description_ar,
    short_description_en: row.short_description_en,
    gender: row.gender,
    concentration: row.concentration,
    origin_style: row.origin_style,
    is_niche: row.is_niche,
    is_featured: row.is_featured,
    is_best_seller: row.is_best_seller,
    is_new_arrival: row.is_new_arrival,
    is_gift_set: row.is_gift_set,
    is_demo: row.is_demo,
    rating_avg: Number(row.rating_avg),
    rating_count: row.rating_count,
    primary_image_url: resolvePrimaryImage(row.images),
    brand: row.brand,
    family: row.family,
    variants: (row.variants ?? []).map(mapVariant),
  }));
}