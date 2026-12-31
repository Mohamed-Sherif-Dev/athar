import Image from "next/image";
import Link from "next/link";
import { ExternalLink, ImagePlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/currencies";
import { getActiveProducts } from "@/lib/queries/catalog";

export default async function AdminProductsPage() {
  const products = await getActiveProducts(100);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="text-xs tracking-[0.18em] text-amber uppercase">
            إدارة الكتالوج
          </p>
          <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
            المنتجات ({products.length})
          </h1>
        </div>

        <Link href="/admin/images">
          <Button variant="primary">
            <span className="inline-flex items-center gap-2">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              إدارة ورفع الصور
            </span>
          </Button>
        </Link>
      </header>

      <div className="overflow-x-auto border border-hairline bg-linen">
        <table className="w-full min-w-[760px] text-right text-sm">
          <thead className="border-b border-hairline bg-travertine text-xs text-taupe">
            <tr>
              <th className="px-4 py-3 font-medium">العطر</th>
              <th className="px-4 py-3 font-medium">العلامة</th>
              <th className="px-4 py-3 font-medium">التركيز</th>
              <th className="px-4 py-3 font-medium">الأحجام</th>
              <th className="px-4 py-3 font-medium">السعر الأساسي</th>
              <th className="px-4 py-3 font-medium">الصورة</th>
              <th className="px-4 py-3 font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {products.map((product) => {
              const defaultVariant =
                product.variants.find((v) => v.is_default) ??
                product.variants[0] ??
                null;

              return (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-sand/60"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-hairline bg-travertine">
                        {product.primary_image_url ? (
                          <Image
                            src={product.primary_image_url}
                            alt={product.name_ar}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-[10px] text-taupe-light">
                            —
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-olive">
                          {product.name_ar}
                        </p>
                        <p dir="ltr" className="text-xs text-taupe">
                          {product.name_en}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-xs text-umber">
                    {product.brand?.name_ar ?? "—"}
                  </td>

                  <td className="px-4 py-3">
                    <Badge variant="neutral">{product.concentration}</Badge>
                  </td>

                  <td className="tabular-price px-4 py-3 text-xs text-taupe">
                    {product.variants.length}
                  </td>

                  <td className="tabular-price px-4 py-3 text-xs font-medium text-olive">
                    {defaultVariant
                      ? formatPrice(defaultVariant.price_sar, "SAR", "ar")
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    {product.primary_image_url ? (
                      <Badge variant="sage">مرفوعة</Badge>
                    ) : (
                      <Badge variant="ochre">بدون صورة</Badge>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-xs">
                      <Link
                        href={`/admin/images?product=${product.id}`}
                        className="inline-flex items-center gap-1 font-medium text-amber hover:text-amber-hover"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        الصور
                      </Link>
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-taupe hover:text-olive"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        معاينة
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}