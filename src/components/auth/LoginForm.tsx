"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

interface LoginFormProps {
  readonly redirectTo?: string;
}

export function LoginForm({ redirectTo = "/admin" }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage("بيانات الدخول غير صحيحة أو لم يتم تفعيل الحساب.");
        setIsLoading(false);
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ أثناء الاتصال. حاول مرة أخرى.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          البريد الإلكتروني
        </label>
        <input
          id="email"
          type="email"
          dir="ltr"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@athar.store"
          className="w-full border border-hairline bg-sand px-4 py-3 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-medium text-umber"
        >
          كلمة المرور
        </label>
        <input
          id="password"
          type="password"
          dir="ltr"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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

      <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isLoading}>
        تسجيل الدخول
      </Button>
    </form>
  );
}