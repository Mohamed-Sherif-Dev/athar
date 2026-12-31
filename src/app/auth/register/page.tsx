import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "إنشاء حساب | أثَـر — ATHAR",
  description:
    "أنشئ حسابك في أثَـر لتتبع طلباتك، حفظ عناوينك، وإدارة مشترياتك العطرية بسهولة.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-[calc(100vh-8rem)] bg-sand px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-md flex-col">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex flex-col items-center gap-1 text-umber transition-opacity hover:opacity-80"
          >
            <span className="font-serif text-3xl tracking-tight">أثَـر</span>
            <span
              dir="ltr"
              className="text-[11px] font-medium tracking-[0.32em] text-taupe"
            >
              ATHAR
            </span>
          </Link>

          <h1 className="mt-6 font-serif text-2xl text-umber sm:text-3xl">
            إنشاء حساب جديد
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            انضم إلى أثَـر لمتابعة طلباتك وحفظ عناوين الشحن الخاصة بك.
          </p>
        </div>

        <section className="rounded-sm border border-hairline bg-linen p-6 sm:p-8">
          <RegisterForm />
        </section>

        <p className="mt-6 text-center text-sm text-taupe">
          لديك حساب بالفعل؟{" "}
          <Link
            href="/auth/login"
            className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
          >
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </main>
  );
}