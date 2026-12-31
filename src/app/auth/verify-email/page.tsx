import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { ResendVerificationButton } from "@/components/auth/ResendVerificationButton";

export const metadata: Metadata = {
  title: "تأكيد البريد الإلكتروني | أثَـر — ATHAR",
  description:
    "تحقق من بريدك الإلكتروني لتفعيل حسابك في أثَـر أو أعد إرسال رابط التفعيل.",
};

interface VerifyEmailPageProps {
  readonly searchParams: Promise<{ readonly email?: string }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const { email } = await searchParams;
  const safeEmail = typeof email === "string" ? email.trim() : "";

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="border border-hairline bg-linen p-8 text-center md:p-10">
        <div className="mb-6 flex flex-col items-center">
          <AtharWordmark variant="compact" tone="dark" />
        </div>

        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-travertine text-olive">
          <MailCheck className="h-5 w-5" strokeWidth={1.5} />
        </div>

        <h1 className="font-editorial-ar text-2xl font-bold text-olive">
          تحقق من بريدك الإلكتروني
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-taupe">
          أرسلنا رابط تفعيل إلى بريدك الإلكتروني. اضغط على الرابط داخل الرسالة
          لإتمام تفعيل حسابك.
        </p>

        {safeEmail ? (
          <p
            dir="ltr"
            className="mt-3 inline-block border border-hairline bg-sand px-3 py-1.5 text-xs font-medium text-umber"
          >
            {safeEmail}
          </p>
        ) : null}

        <div className="mt-7 border-t border-hairline pt-6">
          <p className="mb-4 text-xs text-taupe">
            لم تصلك الرسالة؟ تحقق من مجلد الرسائل غير المرغوب فيها (Spam) أو اطلب
            رابطاً جديداً:
          </p>
          <ResendVerificationButton initialEmail={safeEmail} />
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-taupe">
        تم التفعيل بالفعل؟{" "}
        <Link
          href="/auth/login"
          className="font-medium text-olive underline underline-offset-4 transition-colors hover:text-amber"
        >
          تسجيل الدخول
        </Link>
      </p>
    </main>
  );
}