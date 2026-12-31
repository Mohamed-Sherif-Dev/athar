import type { Metadata } from "next";
import { CartProvider } from "@/components/cart/CartProvider";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "أثَـر | ATHAR — وجهة العطور الفاخرة",
    template: "%s | أثَـر — ATHAR",
  },
  description:
    "وجهة رقمية فاخرة لاكتشاف وشراء العطور العالمية وعطور النيش النادرة في الشرق الأوسط والخليج.",
};

interface RootLayoutProps {
  readonly children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body className="flex min-h-screen flex-col bg-sand text-umber antialiased">
        <CartProvider>
          <StorefrontChrome>
            <div className="flex-1">{children}</div>
          </StorefrontChrome>
        </CartProvider>
      </body>
    </html>
  );
}