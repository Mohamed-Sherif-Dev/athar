"use client";

import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/app/admin/orders/actions";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

interface OrderStatusSelectProps {
  readonly orderId: string;
  readonly currentStatus: OrderStatus;
}

const STATUS_OPTIONS: ReadonlyArray<{
  readonly value: OrderStatus;
  readonly label: string;
}> = [
  { value: "pending", label: "قيد المراجعة" },
  { value: "confirmed", label: "مؤكد" },
  { value: "processing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "out_for_delivery", label: "خارج للتوصيل" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي" },
  { value: "returned", label: "مرتجع" },
];

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: OrderStatusSelectProps) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [feedback, setFeedback] = useState<"idle" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(nextStatus: OrderStatus) {
    const previousStatus = status;
    setStatus(nextStatus);
    setFeedback("idle");
    setErrorMsg(null);

    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, nextStatus);
      if (!result.ok) {
        setStatus(previousStatus);
        setFeedback("error");
        setErrorMsg(result.error);
        return;
      }
      setFeedback("saved");
      window.setTimeout(() => setFeedback("idle"), 2000);
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <select
          value={status}
          disabled={isPending}
          aria-label="تغيير حالة الطلب"
          onChange={(e) => handleChange(e.target.value as OrderStatus)}
          className="border border-hairline bg-sand px-2.5 py-1.5 text-xs font-medium text-umber focus:border-olive focus:outline-none disabled:opacity-60"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {isPending ? (
          <span className="text-[11px] text-taupe">جارٍ الحفظ...</span>
        ) : feedback === "saved" ? (
          <span className="text-[11px] text-sage">تم الحفظ</span>
        ) : null}
      </div>

      {feedback === "error" && errorMsg ? (
        <p className="text-[11px] text-clay">{errorMsg}</p>
      ) : null}
    </div>
  );
}