import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Tag,
  TicketPercent,
} from "lucide-react";
import { AtharWordmark } from "@/components/brand/AtharWordmark";
import { requireStaff } from "@/lib/auth/require-staff";

interface AdminLayoutProps {
  readonly children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "النظرة العامة", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات والصور", icon: Package },
  { href: "/admin/images", label: "رفع صور العطور", icon: ImageIcon },
  { href: "/admin/brands", label: "العلامات التجارية", icon: Tag },
  { href: "/admin/inventory", label: "المخزون والتنبيهات", icon: Boxes },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/coupons", label: "الكوبونات", icon: TicketPercent },
  { href: "/admin/reviews", label: "المراجعات", icon: MessageSquare },
] as const;

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await requireStaff();

  return (
    <div className="min-h-screen bg-sand lg:grid lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="flex flex-col justify-between border-b border-olive-hover bg-olive p-6 text-sand lg:col-span-3 lg:min-h-screen lg:border-b-0 lg:border-l xl:col-span-2">
        <div>
          <div className="border-b border-sand/15 pb-6">
            <AtharWordmark variant="compact" tone="light" />
            <p className="mt-2 text-[11px] tracking-wider text-sand/60">
              لوحة الإدارة المركزية
            </p>
          </div>

          <nav aria-label="قائمة الإدارة" className="mt-6 space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm text-sand/85 transition-colors hover:bg-sand/10 hover:text-sand"
                >
                  <Icon className="h-4 w-4 shrink-0 text-amber" strokeWidth={1.6} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 border-t border-sand/15 pt-5 text-xs">
          <p dir="ltr" className="truncate text-sand/75">
            {session.email}
          </p>
          <p className="mt-1 text-[11px] text-amber">
            {session.roles.join(" · ")}
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-1.5 text-sand/75 transition-colors hover:text-sand"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            العودة للمتجر
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="p-6 md:p-10 lg:col-span-9 xl:col-span-10">
        {children}
      </main>
    </div>
  );
}