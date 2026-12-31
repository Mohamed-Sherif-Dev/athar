"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { useCart } from "@/components/cart/CartProvider";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";

interface NavItem {
  readonly href: string;
  readonly labelAr: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/products", labelAr: "العطور" },
  { href: "/brands", labelAr: "العلامات" },
  { href: "/collections", labelAr: "المجموعات" },
  { href: "/fragrance-finder", labelAr: "مكتشف العطور" },
  { href: "/journal", labelAr: "المجلة" },
];

export function SiteHeader() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { totalItems, isHydrated } = useCart();

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (mounted) {
        setIsLoggedIn(Boolean(data.user));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setIsLoggedIn(Boolean(session?.user));
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMobileOpen(false);
    setIsLoggedIn(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-sand/92 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-olive lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden lg:flex lg:items-center lg:gap-7"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-umber/85 transition-colors hover:text-amber"
            >
              {item.labelAr}
            </Link>
          ))}
        </nav>

        {/* Brand Wordmark */}
        <Link href="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <span className="hidden sm:inline-flex">
            <AtharWordmark variant="full" tone="dark" />
          </span>
          <span className="inline-flex sm:hidden">
            <AtharWordmark variant="compact" tone="dark" />
          </span>
        </Link>

        {/* Utility Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/products"
            aria-label="البحث عن عطر"
            className="inline-flex h-10 w-10 items-center justify-center text-olive transition-colors hover:text-amber"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>
          <Link
            href="/track-order"
            aria-label="تتبع الطلب"
            className="hidden h-10 w-10 items-center justify-center text-olive transition-colors hover:text-amber sm:inline-flex"
          >
            <PackageSearch className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                href="/account"
                aria-label="حسابي (مسجّل الدخول)"
                title="حسابي"
                className="relative hidden h-10 w-10 items-center justify-center text-sage transition-colors hover:text-amber sm:inline-flex"
              >
                <UserCheck className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-sage ring-2 ring-sand" />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
                className="hidden h-10 w-10 cursor-pointer items-center justify-center text-olive transition-colors hover:text-clay sm:inline-flex"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              aria-label="تسجيل الدخول"
              title="تسجيل الدخول"
              className="hidden h-10 w-10 items-center justify-center text-olive transition-colors hover:text-amber sm:inline-flex"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>
          )}

          <Link
            href="/bag"
            aria-label="حقيبة التسوق"
            className="relative inline-flex h-10 w-10 items-center justify-center text-olive transition-colors hover:text-amber"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {isHydrated && totalItems > 0 ? (
              <span
                dir="ltr"
                className="tabular-price absolute top-1 left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 text-[10px] font-medium text-sand"
              >
                {totalItems}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "overflow-hidden border-t border-hairline bg-linen transition-all duration-200 lg:hidden",
          mobileOpen
            ? "max-h-[36rem] opacity-100"
            : "max-h-0 border-t-0 opacity-0",
        )}
      >
        <nav
          aria-label="قائمة الجوال"
          className="flex flex-col divide-y divide-hairline px-5 py-2"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-3.5 text-sm font-medium text-umber transition-colors hover:text-amber"
            >
              {item.labelAr}
            </Link>
          ))}
          <Link
            href="/track-order"
            onClick={() => setMobileOpen(false)}
            className="py-3.5 text-sm font-medium text-umber transition-colors hover:text-amber"
          >
            تتبع الطلب
          </Link>
          {isLoggedIn ? (
            <>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-sm font-medium text-sage transition-colors hover:text-amber"
              >
                حسابي (مسجّل الدخول)
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="cursor-pointer py-3.5 text-right text-sm font-medium text-clay transition-colors hover:opacity-80"
              >
                تسجيل الخروج
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              onClick={() => setMobileOpen(false)}
              className="py-3.5 text-sm font-medium text-umber transition-colors hover:text-amber"
            >
              تسجيل الدخول
            </Link>
          )}
          <Link
            href="/bag"
            onClick={() => setMobileOpen(false)}
            className="py-3.5 text-sm font-medium text-amber"
          >
            حقيبة التسوق {isHydrated && totalItems > 0 ? `(${totalItems})` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}