"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { cn } from "@/lib/cn";
import type { ProductDetailVariant } from "@/lib/queries/product-detail";

interface ProductPurchasePanelProps {
  readonly variants: readonly ProductDetailVariant[];
  readonly productSlug: string;
  readonly productNameAr: string;
  readonly brandNameAr: string;
  readonly imageUrl: string | null;
}

export function ProductPurchasePanel({
  variants,
  productSlug,
  productNameAr,
  brandNameAr,
  imageUrl,
}: ProductPurchasePanelProps) {
  const { addItem } = useCart();
  const defaultVariant =
    variants.find((v) => v.is_default) ?? variants[0] ?? null;

  const [selectedId, setSelectedId] = useState<string>(
    defaultVariant?.id ?? "",
  );
  const [added, setAdded] = useState(false);

  const selected =
    variants.find((v) => v.id === selectedId) ?? defaultVariant;

  if (!selected) {
    return (
      <div className="border border-hairline bg-linen p-5 text-sm text-clay">
        لا توجد أحجام متاحة حاليًا لهذا العطر.
      </div>
    );
  }

  const isOutOfStock = selected.available_quantity <= 0;
  const isLowStock =
    selected.available_quantity > 0 && selected.available_quantity <= 5;

  function handleAddToBag() {
    if (!selected || isOutOfStock) return;
    addItem({
      variantId: selected.id,
      productSlug,
      productNameAr,
      brandNameAr,
      variantLabelAr: selected.label_ar,
      sku: selected.sku,
      unitPriceSar: selected.price_sar,
      imageUrl,
    });
    setAdded(true);
  }

  return (
    <div className="space-y-6">
      {/* Price & Stock Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-hairline py-4">
        <PriceDisplay
          amountInSar={selected.price_sar}
          compareAtInSar={selected.compare_at_sar}
          currency="SAR"
          locale="ar"
          size="lg"
        />

        {isOutOfStock ? (
          <Badge variant="clay">نفد المخزون</Badge>
        ) : isLowStock ? (
          <Badge variant="ochre">
            كمية محدودة ({selected.available_quantity} متبقية)
          </Badge>
        ) : (
          <Badge variant="sage">متوفر للشحن</Badge>
        )}
      </div>

      {/* Size Selector */}
      <div>
        <div className="flex items-center justify-between text-xs text-taupe">
          <span>اختر الحجم</span>
          <span dir="ltr" className="tabular-price text-[11px] text-taupe-light">
            SKU: {selected.sku}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {variants.map((variant) => {
            const active = variant.id === selected.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                  setSelectedId(variant.id);
                  setAdded(false);
                }}
                aria-pressed={active}
                className={cn(
                  "flex cursor-pointer flex-col items-start border p-3.5 text-right transition-colors",
                  active
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-linen text-umber hover:border-hairline-dark",
                )}
              >
                <span className="text-sm font-medium">{variant.label_ar}</span>
                <span
                  dir="ltr"
                  className={cn(
                    "tabular-price mt-1 text-xs",
                    active ? "text-sand/80" : "text-taupe",
                  )}
                >
                  {variant.price_sar.toFixed(2)} SAR
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add to Bag */}
      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={isOutOfStock}
        onClick={handleAddToBag}
      >
        <span className="inline-flex items-center gap-2">
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{isOutOfStock ? "غير متوفر حاليًا" : "إضافة إلى الحقيبة"}</span>
        </span>
      </Button>

      {added ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-sage/35 bg-sage/10 px-4 py-3 text-xs text-sage">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4" aria-hidden="true" />
            أُضيف «{productNameAr} — {selected.label_ar}» إلى الحقيبة.
          </span>
          <Link href="/bag" className="font-medium underline underline-offset-4">
            عرض الحقيبة
          </Link>
        </div>
      ) : null}
    </div>
  );
}