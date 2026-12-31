import type { Metadata } from "next";
import Link from "next/link";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "استعادة كلمة المرور | أثَـر — ATHAR",
  description: "اطلب رابط إعادة تعيين كلمة المرور لحسابك في أثَـر.",
};

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="border border-hairline bg-linen p-8 md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <AtharWordmark variant="compact" tone="dark" />
          <h1 className="font-editorial-ar mt-5 text-2xl font-bold text-olive">
            استعادة كلمة المرور
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-taupe">
            أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لإعادة تعيين كلمة المرور
          </p>
        </div>

        <ForgotPasswordForm />
      </div>

      <p className="mt-6 text-center text-sm text-taupe">
        تذكّرت كلمة المرور؟{" "}
        <Link
          href="/auth/login"
          className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
        >
          العودة لتسجيل الدخول
        </Link>
      </p>
    </main>
  );
}