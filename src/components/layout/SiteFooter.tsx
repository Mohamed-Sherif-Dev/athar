import Link from "next/link";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { GCC_MARKETS } from "@/lib/currencies";

interface FooterLink {
  readonly href: string;
  readonly labelAr: string;
}

const DISCOVER_LINKS: readonly FooterLink[] = [
  { href: "/products", labelAr: "جميع العطور" },
  { href: "/brands", labelAr: "دور العطور" },
  { href: "/collections", labelAr: "المجموعات المختارة" },
  { href: "/fragrance-finder", labelAr: "مكتشف العطور" },
  { href: "/journal", labelAr: "المجلة التحريرية" },
];

const CARE_LINKS: readonly FooterLink[] = [
  { href: "/track-order", labelAr: "تتبع الطلب" },
  { href: "/account", labelAr: "حساب العميل" },
  { href: "/bag", labelAr: "حقيبة التسوق" },
  { href: "/admin", labelAr: "لوحة الإدارة" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-olive-hover bg-olive text-sand">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-5">
            <AtharWordmark variant="full" tone="light" />
            <p className="max-w-xs text-sm leading-relaxed text-sand/75">
              وجهة رقمية فاخرة متعددة العلامات لاكتشاف وشراء العطور العالمية
              وعطور النيش النادرة في الشرق الأوسط والخليج.
            </p>
          </div>

          {/* Discover */}
          <div>
            <h2 className="text-xs font-medium tracking-[0.16em] text-sand/60 uppercase">
              استكشف
            </h2>
            <ul className="mt-5 space-y-3">
              {DISCOVER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-sand/85 transition-colors hover:text-amber"
                  >
                    {link.labelAr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h2 className="text-xs font-medium tracking-[0.16em] text-sand/60 uppercase">
              الحساب والطلبات
            </h2>
            <ul className="mt-5 space-y-3">
              {CARE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-sand/85 transition-colors hover:text-amber"
                  >
                    {link.labelAr}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Markets */}
          <div>
            <h2 className="text-xs font-medium tracking-[0.16em] text-sand/60 uppercase">
              الأسواق المدعومة
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm text-sand/80">
              {GCC_MARKETS.map((market) => (
                <li
                  key={market.countryCode}
                  className="flex items-center justify-between gap-3 border-b border-sand/10 pb-2"
                >
                  <span>{market.nameAr}</span>
                  <span
                    dir="ltr"
                    className="tabular-price text-xs text-sand/60"
                  >
                    {market.currency}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-sand/15 pt-8 text-xs text-sand/60">
          <p>© 2026 أثَـر — ATHAR. جميع الحقوق محفوظة.</p>
          <p>نسخة تطوير تجريبية · بيانات الكتالوج Demo</p>
        </div>
      </div>
    </footer>
  );
}