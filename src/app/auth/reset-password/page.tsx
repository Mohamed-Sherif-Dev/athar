import type { Metadata } from "next";
import Link from "next/link";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "تعيين كلمة مرور جديدة | أثَـر — ATHAR",
  description: "أدخل كلمة المرور الجديدة لإتمام استعادة حسابك في أثَـر.",
};

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="border border-hairline bg-linen p-8 md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <AtharWordmark variant="compact" tone="dark" />
          <h1 className="font-editorial-ar mt-5 text-2xl font-bold text-olive">
            تعيين كلمة مرور جديدة
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-taupe">
            اختر كلمة مرور قوية مكوّنة من 8 أحرف على الأقل لحماية حسابك
          </p>
        </div>

        <ResetPasswordForm />
      </div>

      <p className="mt-6 text-center text-sm text-taupe">
        تحتاج إلى رابط جديد؟{" "}
        <Link
          href="/auth/forgot-password"
          className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
        >
          طلب رابط استعادة
        </Link>
      </p>
    </main>
  );
}