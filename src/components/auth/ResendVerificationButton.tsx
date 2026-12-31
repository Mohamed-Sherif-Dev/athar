"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

interface ResendVerificationButtonProps {
  readonly initialEmail?: string;
}

const COOLDOWN_SECONDS = 60;

export function ResendVerificationButton({
  initialEmail = "",
}: ResendVerificationButtonProps) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setTimeout(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setStatus("error");
      setMessage("يرجى إدخال بريدك الإلكتروني أولاً.");
      return;
    }

    setStatus("loading");
    setMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });

      if (error) {
        setStatus("error");
        setMessage("تعذّر إعادة إرسال الرابط حالياً. يرجى المحاولة بعد قليل.");
        return;
      }

      setStatus("sent");
      setMessage("تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني.");
      setCooldown(COOLDOWN_SECONDS);
    } catch {
      setStatus("error");
      setMessage("حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
    }
  }

  const isDisabled = status === "loading" || cooldown > 0;

  return (
    <form onSubmit={handleResend} className="space-y-4">
      <div className="space-y-1.5 text-right">
        <label
          htmlFor="verify-email-input"
          className="block text-xs font-medium text-umber"
        >
          البريد الإلكتروني
        </label>
        <input
          id="verify-email-input"
          type="email"
          dir="ltr"
          required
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
        disabled={isDisabled}
        className="w-full cursor-pointer border border-olive bg-olive px-5 py-3 text-sm font-medium text-linen transition-colors hover:bg-olive/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading"
          ? "جارٍ الإرسال..."
          : cooldown > 0
            ? `يمكنك إعادة الإرسال خلال ${cooldown} ثانية`
            : "إعادة إرسال رابط التفعيل"}
      </button>
    </form>
  );
}