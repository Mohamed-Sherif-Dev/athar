"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MIN_PASSWORD_LENGTH = 8;

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < MIN_PASSWORD_LENGTH) {
      setStatus("error");
      setMessage(`يجب أن تتكون كلمة المرور من ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`);
      return;
    }

    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setStatus("loading");
    setMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setStatus("error");
        setMessage(
          "تعذّر تحديث كلمة المرور. تأكد أن رابط الاستعادة لم تنتهِ صلاحيته ثم أعد المحاولة.",
        );
        return;
      }

      setStatus("success");
      setMessage("تم تحديث كلمة المرور بنجاح. جارٍ تحويلك إلى حسابك...");
      router.push("/account");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor="new-password"
          className="block text-xs font-medium text-umber"
        >
          كلمة المرور الجديدة
        </label>
        <input
          id="new-password"
          type="password"
          dir="ltr"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border border-hairline bg-sand px-3.5 py-2.5 text-left text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm-new-password"
          className="block text-xs font-medium text-umber"
        >
          تأكيد كلمة المرور الجديدة
        </label>
        <input
          id="confirm-new-password"
          type="password"
          dir="ltr"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border border-hairline bg-sand px-3.5 py-2.5 text-left text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      {message ? (
        <div
          className={`border px-3.5 py-2.5 text-xs leading-relaxed ${
            status === "success"
              ? "border-sage/30 bg-sage/10 text-sage"
              : "border-clay/30 bg-clay/10 text-clay"
          }`}
        >
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading" || status === "success"}
        className="w-full cursor-pointer border border-olive bg-olive px-5 py-3 text-sm font-medium text-linen transition-colors hover:bg-olive/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "جارٍ التحديث..." : "حفظ كلمة المرور الجديدة"}
      </button>
    </form>
  );
}