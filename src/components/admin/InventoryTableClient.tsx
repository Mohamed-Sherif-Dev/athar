"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/client";

export interface AdminInventoryRow {
  readonly variant_id: string;
  readonly sku: string;
  readonly product_name_ar: string;
  readonly brand_name_ar: string;
  readonly variant_label_ar: string;
  readonly quantity_on_hand: number;
  readonly quantity_reserved: number;
  readonly low_stock_threshold: number;
}

interface InventoryTableClientProps {
  readonly initialRows: readonly AdminInventoryRow[];
}

export function InventoryTableClient({
  initialRows,
}: InventoryTableClientProps) {
  const router = useRouter();
  const [rows, setRows] = useState<readonly AdminInventoryRow[]>(initialRows);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const visibleRows = onlyLowStock
    ? rows.filter((r) => r.quantity_on_hand <= r.low_stock_threshold)
    : rows;

  async function adjustStock(row: AdminInventoryRow, delta: number) {
    const nextQty = row.quantity_on_hand + delta;
    if (nextQty < row.quantity_reserved || nextQty < 0) return;

    setBusyId(row.variant_id);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error: updateError } = await supabase
        .from("inventory")
        .update({ quantity_on_hand: nextQty })
        .eq("variant_id", row.variant_id);

      if (updateError) {
        setErrorMessage(`تعذّر تحديث المخزون: ${updateError.message}`);
        return;
      }

      await supabase.from("inventory_movements").insert({
        variant_id: row.variant_id,
        movement_type: "adjustment",
        quantity_delta: delta,
        reason: delta > 0 ? "إضافة يدوية من لوحة الإدارة" : "خصم يدوي من لوحة الإدارة",
        created_by: user?.id ?? null,
      });

      setRows((prev) =>
        prev.map((item) =>
          item.variant_id === row.variant_id
            ? { ...item, quantity_on_hand: nextQty }
            : item,
        ),
      );
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ أثناء تحديث المخزون.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-umber">
          <input
            type="checkbox"
            checked={onlyLowStock}
            onChange={(e) => setOnlyLowStock(e.target.checked)}
            className="h-4 w-4 accent-olive"
          />
          <span>عرض المخزون المنخفض فقط</span>
        </label>
        <span className="tabular-price text-xs text-taupe">
          {visibleRows.length} من {rows.length} صنف
        </span>
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="border border-clay/35 bg-clay/10 px-4 py-2.5 text-xs text-clay"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="overflow-x-auto border border-hairline bg-linen">
        <table className="w-full min-w-[720px] text-right text-sm">
          <thead className="border-b border-hairline bg-travertine text-xs text-taupe">
            <tr>
              <th className="px-4 py-3 font-medium">العطر والحجم</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">المتوفر</th>
              <th className="px-4 py-3 font-medium">المحجوز</th>
              <th className="px-4 py-3 font-medium">الحالة</th>
              <th className="px-4 py-3 font-medium">تعديل سريع</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {visibleRows.map((row) => {
              const isOut = row.quantity_on_hand <= 0;
              const isLow =
                row.quantity_on_hand > 0 &&
                row.quantity_on_hand <= row.low_stock_threshold;
              const busy = busyId === row.variant_id;

              return (
                <tr key={row.variant_id} className="hover:bg-sand/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-olive">
                      {row.product_name_ar} — {row.variant_label_ar}
                    </p>
                    <p className="text-xs text-taupe">{row.brand_name_ar}</p>
                  </td>
                  <td
                    dir="ltr"
                    className="tabular-price px-4 py-3 text-right text-xs text-taupe"
                  >
                    {row.sku}
                  </td>
                  <td className="tabular-price px-4 py-3 font-medium text-olive">
                    {row.quantity_on_hand}
                  </td>
                  <td className="tabular-price px-4 py-3 text-xs text-taupe">
                    {row.quantity_reserved}
                  </td>
                  <td className="px-4 py-3">
                    {isOut ? (
                      <Badge variant="clay">نفد</Badge>
                    ) : isLow ? (
                      <Badge variant="ochre">منخفض</Badge>
                    ) : (
                      <Badge variant="sage">جيد</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy || row.quantity_on_hand <= row.quantity_reserved}
                        onClick={() => adjustStock(row, -1)}
                        aria-label="إنقاص قطعة واحدة"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-hairline bg-sand text-umber hover:border-olive disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => adjustStock(row, 1)}
                        aria-label="إضافة قطعة واحدة"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-hairline bg-sand text-umber hover:border-olive disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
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