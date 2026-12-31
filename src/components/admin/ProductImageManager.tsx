"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Star, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import type { ProductImageRecord, ProductImageType } from "@/types/catalog";

export interface AdminProductOption {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly brand_name_ar: string;
}

interface ProductImageManagerProps {
  readonly products: readonly AdminProductOption[];
  readonly initialImages: readonly ProductImageRecord[];
  readonly initialProductId?: string;
}

const IMAGE_TYPE_OPTIONS: readonly { readonly value: ProductImageType; readonly label: string }[] = [
  { value: "editorial", label: "تحريرية (Editorial)" },
  { value: "bottle", label: "الزجاجة (Bottle)" },
  { value: "packaging", label: "التغليف (Packaging)" },
  { value: "lifestyle", label: "أسلوب حياة (Lifestyle)" },
  { value: "detail", label: "تفاصيل (Detail)" },
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function extractStoragePath(publicUrl: string): string | null {
  const marker = "/storage/v1/object/public/product-images/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

export function ProductImageManager({
  products,
  initialImages,
  initialProductId,
}: ProductImageManagerProps) {
  const router = useRouter();
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId && products.some((p) => p.id === initialProductId)
      ? initialProductId
      : (products[0]?.id ?? ""),
  );
  const [images, setImages] = useState<readonly ProductImageRecord[]>(initialImages);
  const [imageType, setImageType] = useState<ProductImageType>("editorial");
  const [setAsPrimary, setSetAsPrimary] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? null;
  const productImages = images
    .filter((img) => img.product_id === selectedProductId)
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !selectedProduct) return;

    setStatusMessage(null);
    setErrorMessage(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setErrorMessage("الصيغة غير مدعومة. استخدم JPEG أو PNG أو WebP أو AVIF.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("حجم الصورة يتجاوز الحد الأقصى المسموح (5 MB).");
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${selectedProduct.slug}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        setErrorMessage(`فشل رفع الصورة: ${uploadError.message}`);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      const makePrimary = setAsPrimary || productImages.length === 0;

      if (makePrimary && productImages.length > 0) {
        await supabase
          .from("product_images")
          .update({ is_primary: false })
          .eq("product_id", selectedProduct.id);
      }

      const { data: inserted, error: insertError } = await supabase
        .from("product_images")
        .insert({
          product_id: selectedProduct.id,
          url: urlData.publicUrl,
          alt_ar: selectedProduct.name_ar,
          alt_en: selectedProduct.name_en,
          image_type: imageType,
          sort_order: productImages.length,
          is_primary: makePrimary,
        })
        .select(
          "id, product_id, url, alt_ar, alt_en, image_type, sort_order, is_primary",
        )
        .single();

      if (insertError || !inserted) {
        setErrorMessage(
          `تم رفع الملف لكن تعذّر حفظه في قاعدة البيانات: ${insertError?.message ?? ""}`,
        );
        return;
      }

      const newRecord = inserted as ProductImageRecord;
      setImages((prev) => {
        const updated = makePrimary
          ? prev.map((img) =>
              img.product_id === selectedProduct.id
                ? { ...img, is_primary: false }
                : img,
            )
          : prev;
        return [...updated, newRecord];
      });

      setStatusMessage(`تم رفع الصورة وربطها بعطر "${selectedProduct.name_ar}" بنجاح.`);
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ غير متوقع أثناء رفع الصورة.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSetPrimary(imageId: string) {
    if (!selectedProduct) return;
    setErrorMessage(null);
    setStatusMessage(null);

    const supabase = createClient();
    const { error: resetError } = await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", selectedProduct.id);

    if (resetError) {
      setErrorMessage(`تعذّر تحديث الصورة الرئيسية: ${resetError.message}`);
      return;
    }

    const { error: setError } = await supabase
      .from("product_images")
      .update({ is_primary: true })
      .eq("id", imageId);

    if (setError) {
      setErrorMessage(`تعذّر تعيين الصورة الرئيسية: ${setError.message}`);
      return;
    }

    setImages((prev) =>
      prev.map((img) =>
        img.product_id === selectedProduct.id
          ? { ...img, is_primary: img.id === imageId }
          : img,
      ),
    );
    setStatusMessage("تم تعيين الصورة الرئيسية بنجاح.");
    router.refresh();
  }

  async function handleDelete(image: ProductImageRecord) {
    setErrorMessage(null);
    setStatusMessage(null);

    const supabase = createClient();
    const { error: dbError } = await supabase
      .from("product_images")
      .delete()
      .eq("id", image.id);

    if (dbError) {
      setErrorMessage(`تعذّر حذف سجل الصورة: ${dbError.message}`);
      return;
    }

    const storagePath = extractStoragePath(image.url);
    if (storagePath) {
      await supabase.storage.from("product-images").remove([storagePath]);
    }

    setImages((prev) => prev.filter((img) => img.id !== image.id));
    setStatusMessage("تم حذف الصورة بنجاح.");
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Product Picker Sidebar */}
      <aside className="border border-hairline bg-linen p-4 lg:col-span-4">
        <h2 className="mb-3 px-2 text-xs font-medium text-taupe">
          اختر العطر ({products.length})
        </h2>
        <div className="max-h-[520px] space-y-1 overflow-y-auto">
          {products.map((product) => {
            const count = images.filter((i) => i.product_id === product.id).length;
            const active = product.id === selectedProductId;
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  setSelectedProductId(product.id);
                  setStatusMessage(null);
                  setErrorMessage(null);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-right text-sm transition-colors",
                  active
                    ? "bg-olive text-sand"
                    : "text-umber hover:bg-travertine",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{product.name_ar}</p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      active ? "text-sand/75" : "text-taupe",
                    )}
                  >
                    {product.brand_name_ar}
                  </p>
                </div>
                <span
                  className={cn(
                    "tabular-price shrink-0 px-2 py-0.5 text-[11px]",
                    active
                      ? "bg-sand/15 text-sand"
                      : count > 0
                        ? "bg-sage/15 text-sage"
                        : "bg-ochre/15 text-ochre",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Upload & Gallery Panel */}
      <section className="space-y-6 lg:col-span-8">
        {selectedProduct ? (
          <>
            <div className="border border-hairline bg-linen p-6">
              <h2 className="font-editorial-ar text-2xl font-bold text-olive">
                {selectedProduct.name_ar}
              </h2>
              <p dir="ltr" className="font-editorial-en text-sm text-taupe">
                {selectedProduct.name_en} — {selectedProduct.brand_name_ar}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="img-type"
                    className="mb-1.5 block text-xs text-taupe"
                  >
                    نوع الصورة
                  </label>
                  <select
                    id="img-type"
                    value={imageType}
                    onChange={(e) =>
                      setImageType(e.target.value as ProductImageType)
                    }
                    className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
                  >
                    {IMAGE_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 self-end border border-hairline bg-sand px-4 py-2.5 text-sm text-umber">
                  <input
                    type="checkbox"
                    checked={setAsPrimary}
                    onChange={(e) => setSetAsPrimary(e.target.checked)}
                    className="h-4 w-4 accent-olive"
                  />
                  <span>تعيين كصورة رئيسية للمتجر</span>
                </label>
              </div>

              <div className="mt-5">
                <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-hairline-dark bg-travertine/55 px-6 py-8 text-center transition-colors hover:bg-travertine">
                  <Upload className="h-6 w-6 text-amber" aria-hidden="true" />
                  <span className="mt-2 text-sm font-medium text-olive">
                    {isUploading
                      ? "جاري رفع الصورة..."
                      : "اضغط لاختيار صورة من جهازك"}
                  </span>
                  <span className="mt-1 text-xs text-taupe">
                    JPEG, PNG, WebP, AVIF — الحد الأقصى 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={isUploading}
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {statusMessage ? (
                <p className="mt-4 flex items-center gap-2 border border-sage/35 bg-sage/10 px-4 py-2.5 text-xs text-sage">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </p>
              ) : null}

              {errorMessage ? (
                <p
                  role="alert"
                  className="mt-4 border border-clay/35 bg-clay/10 px-4 py-2.5 text-xs text-clay"
                >
                  {errorMessage}
                </p>
              ) : null}
            </div>

            {/* Uploaded Images Grid */}
            <div className="border border-hairline bg-linen p-6">
              <h3 className="font-editorial-ar text-lg font-bold text-olive">
                الصور المرفوعة ({productImages.length})
              </h3>

              {productImages.length === 0 ? (
                <p className="mt-4 text-sm text-taupe">
                  لا توجد صور مرفوعة لهذا العطر بعد. ارفع أول صورة أعلاه وستظهر
                  مباشرة في المتجر.
                </p>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {productImages.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden border border-hairline bg-sand"
                    >
                      <div className="relative aspect-[4/5] w-full bg-travertine">
                        <Image
                          src={img.url}
                          alt={img.alt_ar}
                          fill
                          sizes="(max-width: 768px) 100vw, 40vw"
                          className="object-cover"
                        />
                        {img.is_primary ? (
                          <div className="absolute top-3 right-3">
                            <Badge variant="sage">الرئيسية</Badge>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex items-center justify-between gap-2 p-3">
                        <span className="text-xs text-taupe">
                          {img.image_type}
                        </span>

                        <div className="flex items-center gap-2">
                          {!img.is_primary ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSetPrimary(img.id)}
                            >
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                                رئيسية
                              </span>
                            </Button>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => handleDelete(img)}
                            aria-label="حذف الصورة"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-clay/30 text-clay transition-colors hover:bg-clay hover:text-sand"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}