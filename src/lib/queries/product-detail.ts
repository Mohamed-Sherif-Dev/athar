import { createClient } from "@/lib/supabase/server";
import type {
  BrandRecord,
  FragranceConcentration,
  FragranceFamilyRecord,
  FragranceOriginStyle,
  NotePosition,
  ProductGender,
} from "@/types/catalog";

export interface ProductNoteItem {
  readonly position: NotePosition;
  readonly sort_order: number;
  readonly note: {
    readonly id: string;
    readonly slug: string;
    readonly name_ar: string;
    readonly name_en: string;
  };
}

export interface ProductDetailVariant {
  readonly id: string;
  readonly sku: string;
  readonly volume_ml: number;
  readonly label_ar: string;
  readonly label_en: string;
  readonly price_sar: number;
  readonly compare_at_sar: number | null;
  readonly is_default: boolean;
  readonly available_quantity: number;
}

export interface ProductDetailRecord {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly short_description_ar: string;
  readonly short_description_en: string;
  readonly description_ar: string;
  readonly description_en: string;
  readonly character_ar: string | null;
  readonly character_en: string | null;
  readonly occasion_ar: string | null;
  readonly occasion_en: string | null;
  readonly season_ar: string | null;
  readonly season_en: string | null;
  readonly gender: ProductGender;
  readonly concentration: FragranceConcentration;
  readonly origin_style: FragranceOriginStyle;
  readonly intensity: number | null;
  readonly longevity: number | null;
  readonly is_niche: boolean;
  readonly is_best_seller: boolean;
  readonly is_new_arrival: boolean;
  readonly is_gift_set: boolean;
  readonly is_demo: boolean;
  readonly rating_avg: number;
  readonly rating_count: number;
  readonly brand: Pick<
    BrandRecord,
    "id" | "slug" | "name_ar" | "name_en" | "origin_country_ar" | "origin_country_en"
  > | null;
  readonly family: FragranceFamilyRecord | null;
  readonly variants: readonly ProductDetailVariant[];
  readonly notes: readonly ProductNoteItem[];
}

interface RawInventory {
  readonly quantity_on_hand: number;
  readonly quantity_reserved: number;
}

interface RawDetailVariant {
  readonly id: string;
  readonly sku: string;
  readonly volume_ml: number;
  readonly label_ar: string;
  readonly label_en: string;
  readonly price_sar: number | string;
  readonly compare_at_sar: number | string | null;
  readonly is_default: boolean;
  readonly inventory: RawInventory | readonly RawInventory[] | null;
}

interface RawNoteRow {
  readonly position: NotePosition;
  readonly sort_order: number;
  readonly note: {
    readonly id: string;
    readonly slug: string;
    readonly name_ar: string;
    readonly name_en: string;
  } | null;
}

interface RawDetailRow {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly short_description_ar: string;
  readonly short_description_en: string;
  readonly description_ar: string;
  readonly description_en: string;
  readonly character_ar: string | null;
  readonly character_en: string | null;
  readonly occasion_ar: string | null;
  readonly occasion_en: string | null;
  readonly season_ar: string | null;
  readonly season_en: string | null;
  readonly gender: ProductGender;
  readonly concentration: FragranceConcentration;
  readonly origin_style: FragranceOriginStyle;
  readonly intensity: number | null;
  readonly longevity: number | null;
  readonly is_niche: boolean;
  readonly is_best_seller: boolean;
  readonly is_new_arrival: boolean;
  readonly is_gift_set: boolean;
  readonly is_demo: boolean;
  readonly rating_avg: number | string;
  readonly rating_count: number;
  readonly brand: ProductDetailRecord["brand"];
  readonly family: FragranceFamilyRecord | null;
  readonly variants: readonly RawDetailVariant[] | null;
  readonly product_notes: readonly RawNoteRow[] | null;
}

function resolveAvailableQty(inv: RawDetailVariant["inventory"]): number {
  if (!inv) return 0;
  const row = Array.isArray(inv) ? inv[0] : inv;
  if (!row) return 0;
  return Math.max(0, row.quantity_on_hand - row.quantity_reserved);
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetailRecord | null> {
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
      description_ar,
      description_en,
      character_ar,
      character_en,
      occasion_ar,
      occasion_en,
      season_ar,
      season_en,
      gender,
      concentration,
      origin_style,
      intensity,
      longevity,
      is_niche,
      is_best_seller,
      is_new_arrival,
      is_gift_set,
      is_demo,
      rating_avg,
      rating_count,
      brand:brands!products_brand_id_fkey ( id, slug, name_ar, name_en, origin_country_ar, origin_country_en ),
      family:fragrance_families!products_primary_family_id_fkey ( id, slug, name_ar, name_en, accent_hex ),
      variants:product_variants (
        id, sku, volume_ml, label_ar, label_en, price_sar, compare_at_sar, is_default,
        inventory ( quantity_on_hand, quantity_reserved )
      ),
      product_notes (
        position, sort_order,
        note:fragrance_notes ( id, slug, name_ar, name_en )
      )
      `,
    )
    .eq("slug", slug)
    .is("deleted_at", null)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product "${slug}": ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const raw = data as unknown as RawDetailRow;

  const variants: readonly ProductDetailVariant[] = (raw.variants ?? [])
    .map((v) => ({
      id: v.id,
      sku: v.sku,
      volume_ml: v.volume_ml,
      label_ar: v.label_ar,
      label_en: v.label_en,
      price_sar: Number(v.price_sar),
      compare_at_sar: v.compare_at_sar === null ? null : Number(v.compare_at_sar),
      is_default: v.is_default,
      available_quantity: resolveAvailableQty(v.inventory),
    }))
    .sort((a, b) => a.volume_ml - b.volume_ml);

  const notes: readonly ProductNoteItem[] = (raw.product_notes ?? [])
    .filter((n): n is RawNoteRow & { note: NonNullable<RawNoteRow["note"]> } => n.note !== null)
    .map((n) => ({
      position: n.position,
      sort_order: n.sort_order,
      note: n.note,
    }));

  return {
    id: raw.id,
    slug: raw.slug,
    name_ar: raw.name_ar,
    name_en: raw.name_en,
    short_description_ar: raw.short_description_ar,
    short_description_en: raw.short_description_en,
    description_ar: raw.description_ar,
    description_en: raw.description_en,
    character_ar: raw.character_ar,
    character_en: raw.character_en,
    occasion_ar: raw.occasion_ar,
    occasion_en: raw.occasion_en,
    season_ar: raw.season_ar,
    season_en: raw.season_en,
    gender: raw.gender,
    concentration: raw.concentration,
    origin_style: raw.origin_style,
    intensity: raw.intensity,
    longevity: raw.longevity,
    is_niche: raw.is_niche,
    is_best_seller: raw.is_best_seller,
    is_new_arrival: raw.is_new_arrival,
    is_gift_set: raw.is_gift_set,
    is_demo: raw.is_demo,
    rating_avg: Number(raw.rating_avg),
    rating_count: raw.rating_count,
    brand: raw.brand,
    family: raw.family,
    variants,
    notes,
  };
}