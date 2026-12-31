"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setIsLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isLoading}
      className="inline-flex cursor-pointer items-center gap-2 border border-hairline-dark bg-sand px-4 py-2 text-xs font-medium text-umber transition-colors hover:border-clay hover:text-clay disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
      {isLoading ? "جارٍ الخروج..." : "تسجيل الخروج"}
    </button>
  );
}