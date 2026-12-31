import type { Metadata } from "next";
import Link from "next/link";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "تسجيل الدخول | أثَـر — ATHAR",
};

interface LoginPageProps {
  readonly searchParams: Promise<{
    readonly next?: string;
    readonly error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;
  const safeNext =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/account";

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="border border-hairline bg-linen p-8 md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <AtharWordmark variant="compact" tone="dark" />
          <h1 className="font-editorial-ar mt-5 text-2xl font-bold text-olive">
            تسجيل الدخول
          </h1>
          <p className="mt-1.5 text-xs text-taupe">
            لإدارة المتجر أو متابعة حسابك في أثَـر
          </p>
        </div>

        {error === "auth_callback" ? (
          <div className="mb-5 border border-clay/30 bg-clay/10 px-4 py-3 text-xs leading-relaxed text-clay">
            تعذّر التحقق من رابط المصادقة أو انتهت صلاحيته. يرجى المحاولة مرة
            أخرى أو طلب رابط جديد.
          </div>
        ) : null}

        <LoginForm redirectTo={safeNext} />

        <div className="mt-5 text-center">
          <Link
            href="/auth/forgot-password"
            className="text-xs text-taupe underline underline-offset-4 transition-colors hover:text-amber"
          >
            نسيت كلمة المرور؟
          </Link>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-taupe">
        ليس لديك حساب بعد؟{" "}
        <Link
          href="/auth/register"
          className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
        >
          إنشاء حساب جديد
        </Link>
      </p>
    </main>
  );
}