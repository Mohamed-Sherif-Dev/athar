export type ProductGender = "men" | "women" | "unisex";

export type FragranceConcentration =
  | "EDT"
  | "EDP"
  | "Parfum"
  | "Extrait"
  | "Oil";

export type NotePosition = "top" | "heart" | "base";

export type FragranceOriginStyle = "oriental" | "western" | "fusion";

export type ProductStatus = "draft" | "active" | "archived";

export type ProductImageType =
  | "editorial"
  | "bottle"
  | "packaging"
  | "lifestyle"
  | "detail";

export interface ProductImageRecord {
  readonly id: string;
  readonly product_id: string;
  readonly url: string;
  readonly alt_ar: string;
  readonly alt_en: string;
  readonly image_type: ProductImageType;
  readonly sort_order: number;
  readonly is_primary: boolean;
}

export interface BrandRecord {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly short_bio_ar: string | null;
  readonly short_bio_en: string | null;
  readonly origin_country_ar: string | null;
  readonly origin_country_en: string | null;
  readonly founded_year: number | null;
  readonly logo_url: string | null;
  readonly hero_image_url: string | null;
  readonly is_niche: boolean;
  readonly is_featured: boolean;
  readonly is_demo: boolean;
}

export interface FragranceFamilyRecord {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly accent_hex: string;
}

export interface ProductVariantSummary {
  readonly id: string;
  readonly sku: string;
  readonly volume_ml: number;
  readonly label_ar: string;
  readonly label_en: string;
  readonly price_sar: number;
  readonly compare_at_sar: number | null;
  readonly is_default: boolean;
}

export interface ProductCardRecord {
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
  readonly rating_avg: number;
  readonly rating_count: number;
  readonly primary_image_url: string | null;
  readonly brand: Pick<BrandRecord, "id" | "slug" | "name_ar" | "name_en"> | null;
  readonly family: FragranceFamilyRecord | null;
  readonly variants: readonly ProductVariantSummary[];
}

export interface CatalogSummaryStats {
  readonly brandsCount: number;
  readonly productsCount: number;
  readonly variantsCount: number;
  readonly lowStockCount: number;
}