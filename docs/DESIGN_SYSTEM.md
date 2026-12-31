# DESIGN_SYSTEM.md — ATHAR (أثر)

> المرجع التقني لنظام التصميم المعتمد في المرحلة Phase 1.

## 1. ألوان Tailwind v4 (`src/app/globals.css`)
- **الخلفيات والأسطح:** `bg-sand` (`#F5F1EA`), `bg-travertine` (`#ECE5D8`), `bg-linen` (`#FAF7F2`)
- **الهوية الأساسية:** `olive` (`#2C352D`), `olive-hover` (`#222923`), `teal` (`#264143`), `amber` (`#9E6240`), `amber-hover` (`#875133`)
- **النصوص:** `text-umber` (`#231F1B`), `text-taupe` (`#695F55`), `text-taupe-light` (`#8E8377`)
- **الفواصل:** `border-hairline` (`#D8CFC2`), `border-hairline-dark` (`#BFB4A4`)
- **الحالات الدلالية:** `sage` (`#4D6B53`), `ochre` (`#B07D3B`), `clay` (`#9E4738`), `slate` (`#4A5F6B`)

## 2. الخطوط (`src/lib/fonts.ts`)
- **العربية (`lang="ar"`):** `IBM Plex Sans Arabic` للنصوص والواجهات، `.font-editorial-ar` (`Amiri`) للعناوين التحريرية.
- **الإنجليزية (`lang="en"`):** `Inter` للنصوص والواجهات، `.font-editorial-en` (`Cormorant Garamond`) للعناوين التحريرية.
- **الأسعار والأرقام:** `.tabular-price` (`font-variant-numeric: tabular-nums`).

## 3. قواعد RTL / LTR المستخلصة من المراجعة البصرية
- أي كود لون (`#F5F1EA`)، بريد إلكتروني، رقم هاتف دولي، رمز SKU، أو رقم طلب داخل واجهة عربية يجب أن يحمل `dir="ltr"` لمنع انقلاب الرموز المحايدة (BiDi).
- كلمة `ATHAR` الإنجليزية في الشعار تحمل `dir="ltr"` للحفاظ على صحة تباعد الأحرف.

## 4. المكونات والأدوات المنجزة في Phase 1
| الملف | الغرض |
| :--- | :--- |
| `src/lib/cn.ts` | دمج كلاسات Tailwind بأمان (`clsx` + `tailwind-merge`) |
| `src/lib/fonts.ts` | تحميل خطوط Google وتصدير `fontVariables` |
| `src/lib/currencies.ts` | أنواع العملات الخليجية الـ 6، التحويل من `SAR`، والتنسيق (`2`/`3` خانات عشرية) |
| `src/components/brand/AtharWordmark.tsx` | شعار **أثَـر / ATHAR** (`full` / `compact` / `monogram` + `dark` / `light`) |
| `src/components/ui/Button.tsx` | أزرار موحدة (`primary`, `secondary`, `outline`, `ghost`, `link` + `isLoading`) |
| `src/components/ui/Badge.tsx` | شارات التركيز وحالات المخزون (`neutral`, `amber`, `sage`, `ochre`, `clay`, `slate`) |
| `src/components/ui/PriceDisplay.tsx` | عرض الأسعار المحوّلة مع دعم السعر السابق عند وجود خصم حقيقي فقط |

## 5. إمكانية الوصول والحركة
- Focus ring واضح بلون `amber` (`outline-offset: 2px`).
- احترام `@media (prefers-reduced-motion: reduce)`.
- استخدام حدود دقيقة `1px` (`border-hairline`) بدل الظلال الثقيلة.