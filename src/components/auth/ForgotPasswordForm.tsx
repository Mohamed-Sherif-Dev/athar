"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setStatus("error");
      setMessage("يرجى إدخال بريدك الإلكتروني.");
      return;
    }

    setStatus("loading");
    setMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
        },
      );

      if (error) {
        setStatus("error");
        setMessage("تعذّر إرسال رابط الاستعادة حالياً. يرجى المحاولة بعد قليل.");
        return;
      }

      setStatus("sent");
      setMessage(
        "إذا كان هذا البريد مسجلاً لدينا، فقد أرسلنا إليه رابطاً لإعادة تعيين كلمة المرور.",
      );
    } catch {
      setStatus("error");
      setMessage("حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="block text-xs font-medium text-umber"
        >
          البريد الإلكتروني
        </label>
        <input
          id="forgot-email"
          type="email"
          dir="ltr"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full border border-hairline bg-sand px-3.5 py-2.5 text-left text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      {message ? (
        <div
          className={`border px-3.5 py-2.5 text-xs leading-relaxed ${
            status === "sent"
              ? "border-sage/30 bg-sage/10 text-sage"
              : "border-clay/30 bg-clay/10 text-clay"
          }`}
        >
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full cursor-pointer border border-olive bg-olive px-5 py-3 text-sm font-medium text-linen transition-colors hover:bg-olive/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "جارٍ الإرسال..." : "إرسال رابط إعادة التعيين"}
      </button>
    </form>
  );
}