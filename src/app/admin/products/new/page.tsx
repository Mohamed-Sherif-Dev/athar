import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CreateProductForm,
  type SimpleOption,
} from "@/components/admin/CreateProductForm";
import { getActiveBrands } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

export default async function AdminNewProductPage() {
  const supabase = await createClient();

  const [brands, familiesRes] = await Promise.all([
    getActiveBrands(),
    supabase
      .from("fragrance_families")
      .select("id, name_ar")
      .order("sort_order", { ascending: true }),
  ]);

  const brandOptions: readonly SimpleOption[] = brands.map((b) => ({
    id: b.id,
    name_ar: b.name_ar,
  }));

  const familyOptions: readonly SimpleOption[] = (familiesRes.data ?? []).map(
    (f) => ({
      id: String(f.id),
      name_ar: String(f.name_ar),
    }),
  );

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-taupe hover:text-amber"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          العودة لقائمة المنتجات
        </Link>
        <h1 className="font-editorial-ar mt-3 text-3xl font-bold text-olive">
          إضافة عطر جديد
        </h1>
        <p className="mt-1 text-sm text-taupe">
          أضف بيانات العطر وأول حجم ومخزون ابتدائي، ثم سيتم توجيهك مباشرة لرفع
          صوره الحقيقية.
        </p>
      </header>

      <CreateProductForm brands={brandOptions} families={familyOptions} />
    </div>
  );
}