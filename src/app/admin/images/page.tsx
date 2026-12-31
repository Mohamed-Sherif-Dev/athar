import {
  ProductImageManager,
  type AdminProductOption,
} from "@/components/admin/ProductImageManager";
import { getActiveProducts } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";
import type { ProductImageRecord } from "@/types/catalog";

interface AdminImagesPageProps {
  readonly searchParams: Promise<{ readonly product?: string }>;
}

export default async function AdminImagesPage({
  searchParams,
}: AdminImagesPageProps) {
  const { product: initialProductId } = await searchParams;
  const supabase = await createClient();

  const [products, imagesRes] = await Promise.all([
    getActiveProducts(100),
    supabase
      .from("product_images")
      .select(
        "id, product_id, url, alt_ar, alt_en, image_type, sort_order, is_primary",
      )
      .order("sort_order", { ascending: true }),
  ]);

  if (imagesRes.error) {
    throw new Error(`Failed to load product images: ${imagesRes.error.message}`);
  }

  const productOptions: readonly AdminProductOption[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name_ar: p.name_ar,
    name_en: p.name_en,
    brand_name_ar: p.brand?.name_ar ?? "أثَـر",
  }));

  const initialImages = (imagesRes.data ?? []) as readonly ProductImageRecord[];

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          إدارة الوسائط
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          رفع صور العطور
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-taupe">
          اختر أي عطر وارفع صوره الحقيقية مباشرة إلى Supabase Storage. الصورة
          المعيّنة كرئيسية ستظهر فورًا في الصفحة الرئيسية وقائمة العطور وصفحة
          المنتج.
        </p>
      </header>

      <ProductImageManager
        products={productOptions}
        initialImages={initialImages}
        initialProductId={initialProductId}
      />
    </div>
  );
}