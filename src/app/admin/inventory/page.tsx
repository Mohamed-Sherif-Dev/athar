import {
  InventoryTableClient,
  type AdminInventoryRow,
} from "@/components/admin/InventoryTableClient";
import { createClient } from "@/lib/supabase/server";

interface RawInventoryJoin {
  readonly variant_id: string;
  readonly quantity_on_hand: number;
  readonly quantity_reserved: number;
  readonly low_stock_threshold: number;
  readonly variant: {
    readonly sku: string;
    readonly label_ar: string;
    readonly product: {
      readonly name_ar: string;
      readonly brand: {
        readonly name_ar: string;
      } | null;
    } | null;
  } | null;
}

export default async function AdminInventoryPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inventory")
    .select(
      `
      variant_id,
      quantity_on_hand,
      quantity_reserved,
      low_stock_threshold,
      variant:product_variants (
        sku,
        label_ar,
        product:products (
          name_ar,
          brand:brands!products_brand_id_fkey ( name_ar )
        )
      )
      `,
    )
    .order("quantity_on_hand", { ascending: true });

  if (error) {
    throw new Error(`Failed to load inventory: ${error.message}`);
  }

  const rawRows = (data ?? []) as unknown as readonly RawInventoryJoin[];
  const rows: readonly AdminInventoryRow[] = rawRows.map((item) => ({
    variant_id: item.variant_id,
    sku: item.variant?.sku ?? "—",
    product_name_ar: item.variant?.product?.name_ar ?? "—",
    brand_name_ar: item.variant?.product?.brand?.name_ar ?? "—",
    variant_label_ar: item.variant?.label_ar ?? "—",
    quantity_on_hand: item.quantity_on_hand,
    quantity_reserved: item.quantity_reserved,
    low_stock_threshold: item.low_stock_threshold,
  }));

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          العمليات والمخزن
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          إدارة المخزون
        </h1>
        <p className="mt-2 text-sm text-taupe">
          مرتب تلقائيًا من الأقل توفرًا لتظهر تنبيهات النقص فورًا. كل تعديل
          يُسجَّل داخل <code dir="ltr">inventory_movements</code>.
        </p>
      </header>

      <InventoryTableClient initialRows={rows} />
    </div>
  );
}