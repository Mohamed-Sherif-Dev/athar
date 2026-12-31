import type { Metadata } from "next";
import Link from "next/link";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { TrackOrderForm } from "@/components/orders/TrackOrderForm";

export const metadata: Metadata = {
  title: "تتبع الطلب | أثَـر — ATHAR",
  description: "تابع حالة طلبك في أثَـر باستخدام رقم الطلب والبريد الإلكتروني.",
};

export default function TrackOrderPage() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-5 py-16">
      <div className="border border-hairline bg-linen p-8 md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <AtharWordmark variant="compact" tone="dark" />
          <h1 className="font-editorial-ar mt-5 text-2xl font-bold text-olive md:text-3xl">
            تتبع طلبك
          </h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-taupe md:text-sm">
            أدخل رقم الطلب (<span dir="ltr" className="font-mono">ATH-...</span>)
            والبريد الإلكتروني المستخدم أثناء الشراء للاطلاع على آخر التحديثات.
          </p>
        </div>

        <TrackOrderForm />
      </div>

      <p className="mt-6 text-center text-sm text-taupe">
        لديك حساب؟{" "}
        <Link
          href="/account"
          className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
        >
          استعراض جميع طلباتك من حسابي
        </Link>
      </p>
    </main>
  );
}