"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage("يرجى إدخال الاسم الكامل.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const normalizedEmail = email.trim();
      const redirectTo = `${window.location.origin}/auth/callback?next=/account`;

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        setErrorMessage(`تعذّر إنشاء الحساب: ${error.message}`);
        return;
      }

      if (data.session) {
        router.push("/account");
        router.refresh();
        return;
      }

      router.push(
        `/auth/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
      );
    } catch {
      setErrorMessage("حدث خطأ أثناء الاتصال. حاول مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="full-name"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          الاسم الكامل
        </label>
        <input
          id="full-name"
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="محمد شريف"
          className="w-full border border-hairline bg-sand px-4 py-3 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="reg-email"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          البريد الإلكتروني
        </label>
        <input
          id="reg-email"
          type="email"
          dir="ltr"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          className="w-full border border-hairline bg-sand px-4 py-3 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="reg-password"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          كلمة المرور (8 أحرف على الأقل)
        </label>
        <input
          id="reg-password"
          type="password"
          dir="ltr"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border border-hairline bg-sand px-4 py-3 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          تأكيد كلمة المرور
        </label>
        <input
          id="confirm-password"
          type="password"
          dir="ltr"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border border-hairline bg-sand px-4 py-3 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="border border-clay/35 bg-clay/10 px-4 py-2.5 text-xs text-clay"
        >
          {errorMessage}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={isLoading}
      >
        إنشاء الحساب
      </Button>

      <p className="pt-2 text-center text-xs text-taupe">
        لديك حساب بالفعل؟{" "}
        <Link
          href="/auth/login"
          className="font-medium text-amber hover:text-amber-hover"
        >
          تسجيل الدخول
        </Link>
      </p>
    </form>
  );
}