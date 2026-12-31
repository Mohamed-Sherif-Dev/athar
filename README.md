# ATHAR / أثَـر — Luxury Multi-Brand Perfume E-Commerce Platform

منصة تجارة إلكترونية فاخرة متعددة العلامات للعطور العالمية وعطور النيش، موجهة لأسواق الشرق الأوسط والخليج (`SA`, `AE`, `KW`, `QA`, `BH`, `OM`)، مع دعم كامل للغة العربية (RTL) وتعدد العملات (`SAR`, `AED`, `KWD`, `QAR`, `BHD`, `OMR` بعملة أساسية `SAR`).

> **حالة المشروع:** نسخة تطوير تجريبية (Phase 1 — Centralized Luxury Multi-Brand Retailer).
> بيانات الكتالوج والمنتجات الحالية تجريبية (`is_demo = true`). بوابات الدفع والشحن المباشرة غير مفعّلة إلكترونياً بعد، وتُحفظ الطلبات بحالة `pending`.

---

## التقنيات المستخدمة (Tech Stack)

- **Frontend / Framework:** Next.js 16 (App Router, Turbopack), React, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** Tailwind CSS v4 (`@theme inline`) بهوية **Modern Luxury Editorial**
- **Icons:** `lucide-react`
- **Backend & Database:** Supabase Cloud (PostgreSQL + Row Level Security + least-privilege `GRANT`s)
- **Auth:** Supabase Auth (Cookie-based SSR sessions)
- **Storage:** Supabase Storage (`product-images` bucket — public read, staff write)
- **Validation:** Zod
- **Deployment:** Vercel

---

## الصفحات والمسارات الرئيسية

### المتجر (Storefront)
- `/` — الصفحة الرئيسية التحريرية
- `/products` — الكتالوج والفلاتر
- `/products/[slug]` — تفاصيل العطر، الهرم العطري، معرض الصور، والإضافة للسلة
- `/brands` و `/brands/[slug]` — دور العطور
- `/collections` و `/collections/[slug]` — المجموعات المختارة
- `/fragrance-finder` — مكتشف العطور التفاعلي
- `/journal` — المجلة التحريرية (`editorial_stories`)
- `/bag` — حقيبة التسوق (`localStorage`: `athar_cart_v1`)
- `/checkout` — إتمام الطلب (حساب الأسعار والخصومات والضريبة على السيرفر فقط)
- `/track-order` — تتبع الطلب برقم الطلب (`ATH-...`) + البريد الإلكتروني

### المصادقة وحساب العميل (Auth & Account)
- `/auth/login` — تسجيل الدخول
- `/auth/register` — إنشاء حساب جديد
- `/auth/verify-email` — تأكيد البريد الإلكتروني وإعادة إرسال الرابط
- `/auth/forgot-password` — طلب رابط استعادة كلمة المرور
- `/auth/reset-password` — تعيين كلمة مرور جديدة
- `/auth/callback` — معالجة روابط التحقق من Supabase Auth
- `/account` — حساب العميل (البيانات الشخصية، الطلبات، العناوين، تسجيل الخروج)

### لوحة الإدارة (`/admin`)
محمية على السيرفر عبر جدول `user_roles`:
- `/admin` — مؤشرات الأداء وقائمة المنتجات الناقصة صوراً
- `/admin/products` و `/admin/products/new` — إدارة وإضافة المنتجات
- `/admin/images` — رفع وتعيين الصورة الأساسية وحذف صور المنتجات (Supabase Storage)
- `/admin/inventory` — تعديل المخزون مع تسجيل `inventory_movements`
- `/admin/brands` — إدارة العلامات التجارية
- `/admin/orders` — مراجعة الطلبات
- `/admin/coupons` — إدارة كوبونات الخصم
- `/admin/reviews` — مراجعة التقييمات

---

## متغيرات البيئة المطلوبة (Environment Variables)

أنشئ ملف `.env.local` محلياً (مُضاف في `.gitignore` ولا يُرفع إلى GitHub أبداً)، وأضف نفس المتغيرات في **Vercel**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

> **تنبيه أمني:** لا تضع `SUPABASE_SERVICE_ROLE_KEY` في أي Client Component أو تبدأه بـ `NEXT_PUBLIC_`. يُستخدم فقط داخل Server Actions / Server Code.

---

## التشغيل المحلي (Local Setup — PowerShell)

```powershell
# 1. تثبيت الحزم
npm install

# 2. التحقق من ملف البيئة
Copy-Item .env.example .env.local
# ثم عدّل .env.local بقيم مشروعك في Supabase

# 3. فحص الأنواع وبناء المشروع
npx tsc --noEmit
npm run build

# 4. تشغيل خادم التطوير
npm run dev
```

### تهيئة قاعدة البيانات (Supabase SQL Editor)
نفّذ ملفات الـ migrations بالترتيب داخل **SQL Editor**:
1. `supabase/migrations/0001_core_and_identity.sql`
2. `supabase/migrations/0002_catalog_and_inventory.sql`
3. `supabase/migrations/0003_commerce_content_and_audit.sql`
4. `supabase/migrations/0004_rls_policies.sql`
5. `supabase/migrations/0005_grants.sql`
6. `supabase/migrations/0006_storage_product_images.sql`
7. `supabase/seed.sql` (لبيانات العرض التجريبية)

> لترقية حسابك إلى `super_admin`، أضف صفاً في جدول `public.user_roles` مرتبطاً بـ `user_id` الخاص بك.

---

## إعداد روابط المصادقة في Supabase (للـ Local و Vercel)

من لوحة تحكم Supabase اذهب إلى:
**Authentication → URL Configuration**

1. **Site URL:**
   - بعد الرفع على Vercel: `https://YOUR-VERCEL-DOMAIN.vercel.app`
2. **Redirect URLs:** أضف كلاً من:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-DOMAIN.vercel.app/auth/callback`
   - `https://*.vercel.app/auth/callback` (اختياري لروابط الـ Preview Deployments)

> **ملاحظة حول البريد الإلكتروني:** مزود البريد المدمج في Supabase مخصص للاختبار فقط وله حد إرسال منخفض جداً بالساعة. للإنتاج الفعلي، يُنصح بربط **Custom SMTP** (مثل Resend أو Brevo) من **Authentication → SMTP Settings**.

---

## النشر على GitHub و Vercel

1. أنشئ مستودعاً جديداً (Private يُفضّل) على GitHub.
2. ارفع الكود باستخدام أوامر Git (تأكد أن `.env.local` غير متتبع).
3. اربط المستودع في **Vercel → New Project**.
4. أضف متغيرات البيئة الثلاثة في **Settings → Environment Variables**.
5. اضغط **Deploy** ثم حدّث **Site URL** و**Redirect URLs** في Supabase برابط Vercel النهائي.