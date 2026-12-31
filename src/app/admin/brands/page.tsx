import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getActiveBrands, getActiveProducts } from "@/lib/queries/catalog";

export default async function AdminBrandsPage() {
  const [brands, products] = await Promise.all([
    getActiveBrands(),
    getActiveProducts(100),
  ]);

  const counts = new Map<string, number>();
  products.forEach((p) => {
    if (p.brand) {
      counts.set(p.brand.id, (counts.get(p.brand.id) ?? 0) + 1);
    }
  });

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          إدارة الدور
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          العلامات التجارية ({brands.length})
        </h1>
      </header>

      <div className="overflow-x-auto border border-hairline bg-linen">
        <table className="w-full min-w-[680px] text-right text-sm">
          <thead className="border-b border-hairline bg-travertine text-xs text-taupe">
            <tr>
              <th className="px-4 py-3 font-medium">العلامة</th>
              <th className="px-4 py-3 font-medium">التصنيف</th>
              <th className="px-4 py-3 font-medium">المنشأ</th>
              <th className="px-4 py-3 font-medium">التأسيس</th>
              <th className="px-4 py-3 font-medium">العطور</th>
              <th className="px-4 py-3 font-medium">معاينة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {brands.map((brand) => (
              <tr key={brand.id} className="hover:bg-sand/60">
                <td className="px-4 py-3">
                  <p className="font-medium text-olive">{brand.name_ar}</p>
                  <p dir="ltr" className="text-xs text-taupe">
                    {brand.name_en}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {brand.is_niche ? (
                    <Badge variant="amber">Niche</Badge>
                  ) : (
                    <Badge variant="neutral">Atelier</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-umber">
                  {brand.origin_country_ar ?? "—"}
                </td>
                <td className="tabular-price px-4 py-3 text-xs text-taupe">
                  {brand.founded_year ?? "—"}
                </td>
                <td className="tabular-price px-4 py-3 text-xs font-medium text-olive">
                  {counts.get(brand.id) ?? 0}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/brands/${brand.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-amber hover:text-amber-hover"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    عرض
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}