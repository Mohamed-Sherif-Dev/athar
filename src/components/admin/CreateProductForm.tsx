"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import type {
  FragranceConcentration,
  FragranceOriginStyle,
  ProductGender,
} from "@/types/catalog";

export interface SimpleOption {
  readonly id: string;
  readonly name_ar: string;
}

interface CreateProductFormProps {
  readonly brands: readonly SimpleOption[];
  readonly families: readonly SimpleOption[];
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CreateProductForm({
  brands,
  families,
}: CreateProductFormProps) {
  const router = useRouter();
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const [familyId, setFamilyId] = useState(families[0]?.id ?? "");
  const [shortDescAr, setShortDescAr] = useState("");
  const [gender, setGender] = useState<ProductGender>("unisex");
  const [concentration, setConcentration] =
    useState<FragranceConcentration>("EDP");
  const [originStyle, setOriginStyle] =
    useState<FragranceOriginStyle>("fusion");
  const [volumeMl, setVolumeMl] = useState("100");
  const [priceSar, setPriceSar] = useState("650");
  const [stockQty, setStockQty] = useState("20");
  const [isNiche, setIsNiche] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const slug = slugify(nameEn);
    const parsedPrice = Number(priceSar);
    const parsedVolume = Math.floor(Number(volumeMl));
    const parsedStock = Math.max(0, Math.floor(Number(stockQty)));

    if (!slug) {
      setErrorMessage("اكتب الاسم الإنجليزي بأحرف واضحة لإنشاء رابط المنتج.");
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage("السعر بالريال يجب أن يكون أكبر من صفر.");
      return;
    }

    if (!Number.isFinite(parsedVolume) || parsedVolume <= 0) {
      setErrorMessage("الحجم بالمل يجب أن يكون أكبر من صفر.");
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();

      const { data: product, error: prodErr } = await supabase
        .from("products")
        .insert({
          brand_id: brandId,
          primary_family_id: familyId || null,
          slug,
          name_ar: nameAr.trim(),
          name_en: nameEn.trim(),
          short_description_ar: shortDescAr.trim(),
          short_description_en: shortDescAr.trim(),
          description_ar: shortDescAr.trim(),
          description_en: shortDescAr.trim(),
          gender,
          concentration,
          origin_style: originStyle,
          is_niche: isNiche,
          is_new_arrival: true,
          is_demo: false,
          status: "active",
        })
        .select("id")
        .single();

      if (prodErr || !product) {
        setErrorMessage(`تعذّر إنشاء العطر: ${prodErr?.message ?? ""}`);
        return;
      }

      const sku = `${slug.toUpperCase().replace(/-/g, "_")}_${parsedVolume}ML`;

      const { data: variant, error: varErr } = await supabase
        .from("product_variants")
        .insert({
          product_id: product.id,
          sku,
          volume_ml: parsedVolume,
          label_ar: `${parsedVolume} مل`,
          label_en: `${parsedVolume} ml`,
          price_sar: parsedPrice,
          is_default: true,
          is_active: true,
          sort_order: 1,
        })
        .select("id")
        .single();

      if (varErr || !variant) {
        setErrorMessage(`تم إنشاء العطر لكن تعذّر إنشاء الحجم: ${varErr?.message ?? ""}`);
        return;
      }

      await supabase.from("inventory").insert({
        variant_id: variant.id,
        quantity_on_hand: parsedStock,
        quantity_reserved: 0,
        low_stock_threshold: 5,
      });

      router.push(`/admin/images?product=${product.id}`);
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ غير متوقع أثناء الحفظ.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 border border-hairline bg-linen p-6 md:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name-ar" className="mb-1.5 block text-xs text-taupe">
            اسم العطر (بالعربي)
          </label>
          <input
            id="name-ar"
            required
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            placeholder="عود الليل"
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="name-en" className="mb-1.5 block text-xs text-taupe">
            اسم العطر (بالإنجليزي)
          </label>
          <input
            id="name-en"
            dir="ltr"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="Oud Al Layl"
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="brand" className="mb-1.5 block text-xs text-taupe">
            العلامة التجارية
          </label>
          <select
            id="brand"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          >
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name_ar}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="family" className="mb-1.5 block text-xs text-taupe">
            العائلة العطرية
          </label>
          <select
            id="family"
            value={familyId}
            onChange={(e) => setFamilyId(e.target.value)}
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          >
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name_ar}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="desc" className="mb-1.5 block text-xs text-taupe">
          وصف مختصر للعطر
        </label>
        <textarea
          id="desc"
          required
          rows={3}
          value={shortDescAr}
          onChange={(e) => setShortDescAr(e.target.value)}
          placeholder="مزيج فاخر من العود المعتّق والزعفران..."
          className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="gender" className="mb-1.5 block text-xs text-taupe">
            الجنس
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value as ProductGender)}
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          >
            <option value="unisex">للجنسين</option>
            <option value="men">رجالي</option>
            <option value="women">نسائي</option>
          </select>
        </div>

        <div>
          <label htmlFor="conc" className="mb-1.5 block text-xs text-taupe">
            التركيز
          </label>
          <select
            id="conc"
            value={concentration}
            onChange={(e) =>
              setConcentration(e.target.value as FragranceConcentration)
            }
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          >
            <option value="EDT">EDT</option>
            <option value="EDP">EDP</option>
            <option value="Parfum">Parfum</option>
            <option value="Extrait">Extrait</option>
            <option value="Oil">Oil</option>
          </select>
        </div>

        <div>
          <label htmlFor="style" className="mb-1.5 block text-xs text-taupe">
            الطابع
          </label>
          <select
            id="style"
            value={originStyle}
            onChange={(e) =>
              setOriginStyle(e.target.value as FragranceOriginStyle)
            }
            className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          >
            <option value="fusion">مزيج شرقي غربي</option>
            <option value="oriental">شرقي</option>
            <option value="western">غربي</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="vol" className="mb-1.5 block text-xs text-taupe">
            الحجم الافتراضي (مل)
          </label>
          <input
            id="vol"
            type="number"
            dir="ltr"
            min="1"
            required
            value={volumeMl}
            onChange={(e) => setVolumeMl(e.target.value)}
            className="tabular-price w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          />
        </div>

        <div>
          <label htmlFor="price" className="mb-1.5 block text-xs text-taupe">
            السعر (SAR)
          </label>
          <input
            id="price"
            type="number"
            dir="ltr"
            step="0.01"
            min="1"
            required
            value={priceSar}
            onChange={(e) => setPriceSar(e.target.value)}
            className="tabular-price w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          />
        </div>

        <div>
          <label htmlFor="stock" className="mb-1.5 block text-xs text-taupe">
            الكمية الابتدائية
          </label>
          <input
            id="stock"
            type="number"
            dir="ltr"
            min="0"
            required
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            className="tabular-price w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
          />
        </div>
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-umber">
        <input
          type="checkbox"
          checked={isNiche}
          onChange={(e) => setIsNiche(e.target.checked)}
          className="h-4 w-4 accent-olive"
        />
        <span>تصنيف كعطر نيش (Niche Perfume)</span>
      </label>

      {errorMessage ? (
        <p
          role="alert"
          className="border border-clay/35 bg-clay/10 px-4 py-2.5 text-xs text-clay"
        >
          {errorMessage}
        </p>
      ) : null}

      <Button type="submit" variant="primary" size="lg" isLoading={isSaving}>
        <span className="inline-flex items-center gap-2">
          <Plus className="h-4 w-4" aria-hidden="true" />
          حفظ العطر والانتقال لرفع صوره
        </span>
      </Button>
    </form>
  );
}