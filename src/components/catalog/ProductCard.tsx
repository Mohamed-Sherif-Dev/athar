import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import type { CurrencyCode } from "@/lib/currencies";
import type { ProductCardRecord } from "@/types/catalog";

interface ProductCardProps {
  readonly product: ProductCardRecord;
  readonly currency?: CurrencyCode;
}

const GENDER_LABEL_AR: Readonly<Record<ProductCardRecord["gender"], string>> = {
  men: "رجالي",
  women: "نسائي",
  unisex: "للجنسين",
};

export function ProductCard({
  product,
  currency = "SAR",
}: ProductCardProps) {
  const defaultVariant =
    product.variants.find((v) => v.is_default) ?? product.variants[0] ?? null;

  const accentHex = product.family?.accent_hex ?? "#9E6240";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col justify-between border border-hairline bg-linen transition-colors duration-200 hover:border-hairline-dark"
    >
      {/* Editorial Visual Frame */}
      <div
        className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden"
        style={
          product.primary_image_url
            ? undefined
            : {
                background: `linear-gradient(155deg, ${accentHex}1F 0%, #ECE5D8 60%, #F5F1EA 100%)`,
              }
        }
      >
        {product.primary_image_url ? (
          <Image
            src={product.primary_image_url}
            alt={product.name_ar}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : null}

        {/* Badges overlay */}
        <div className="relative z-10 flex items-start justify-between gap-2 p-5">
          <Badge variant="neutral">{product.concentration}</Badge>
          {product.is_best_seller ? (
            <Badge variant="sage">الأكثر مبيعًا</Badge>
          ) : product.is_gift_set ? (
            <Badge variant="amber">مجموعة هدايا</Badge>
          ) : product.is_new_arrival ? (
            <Badge variant="slate">وصل حديثًا</Badge>
          ) : null}
        </div>

        {/* Fallback silhouette only when no image is uploaded yet */}
        {!product.primary_image_url ? (
          <div className="relative z-10 flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center transition-transform duration-500 ease-out group-hover:-translate-y-1">
              <div
                className="h-5 w-7 rounded-t-[2px] border border-umber/25"
                style={{ backgroundColor: accentHex }}
              />
              <div className="h-1.5 w-3 border-x border-umber/20 bg-sand/80" />
              <div className="flex h-28 w-20 items-center justify-center border border-umber/20 bg-sand/65 backdrop-blur-xs">
                <span
                  dir="ltr"
                  className="font-editorial-en text-[10px] tracking-[0.25em] text-umber/60 uppercase"
                >
                  ATHAR
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div
          className={`relative z-10 flex items-center justify-between px-5 py-3 text-[11px] ${
            product.primary_image_url
              ? "bg-gradient-to-t from-umber/60 to-transparent text-sand"
              : "text-taupe"
          }`}
        >
          <span>{product.family?.name_ar ?? "مجموعة خاصة"}</span>
          <span>{GENDER_LABEL_AR[product.gender]}</span>
        </div>
      </div>

      {/* Product Copy */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium tracking-wider text-taupe">
            {product.brand?.name_ar ?? "أثَـر"}
          </p>
          <h3 className="font-editorial-ar mt-1.5 text-xl font-bold text-olive transition-colors group-hover:text-amber">
            {product.name_ar}
          </h3>
          <p dir="ltr" className="font-editorial-en text-sm text-taupe">
            {product.name_en}
          </p>
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-taupe">
            {product.short_description_ar}
          </p>
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-hairline pt-4">
          {defaultVariant ? (
            <div>
              <PriceDisplay
                amountInSar={defaultVariant.price_sar}
                compareAtInSar={defaultVariant.compare_at_sar}
                currency={currency}
                locale="ar"
                size="sm"
              />
              <p className="mt-0.5 text-[11px] text-taupe-light">
                {defaultVariant.label_ar}
              </p>
            </div>
          ) : (
            <span className="text-xs text-clay">غير متاح</span>
          )}

          <span dir="ltr" className="tabular-price text-xs text-taupe">
            ★ {product.rating_avg.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}