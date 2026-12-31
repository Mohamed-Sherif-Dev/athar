# DECISIONS_LOG.md — ATHAR (أثر)

> سجل رسمي للقرارات التجارية، التصميمية، والمعمارية المعتمدة للمشروع.

## ADR-001: اعتماد الاسم التجاري `ATHAR / أثر`
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:** اعتماد اسم **أثر (ATHAR)** للعلامة التجارية ومنصة التجارة الإلكترونية.
- **السبب:** اسم عربي أصيل مرتبط بالذاكرة العطرية، قصير وسهل النطق والكتابة عالميًا، ويناسب وجهة عطور متعددة العلامات (Multi-Brand House).
- **البدائل المطروحة:** `رواق / RIWAQ`، `ميزان / MIZAN`، `سكون / SUKUN`، `ندى / NADA`.
- **إجراء قبل الإطلاق التجاري:** التحقق من توفر النطاقات (`.com`, `.ae`, `.sa`) وتسجيل العلامة التجارية رسميًا في الأسواق المستهدفة.

## ADR-002: نموذج العمل المركزي (Centralized Retail Model)
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:** اعتماد نموذج **Luxury Multi-Brand Perfume Retailer** بإدارة مركزية واحدة للمخزون والأسعار والطلبات.
- **السبب:** ضبط الجودة، الأصالة، تجربة الإهداء الموحدة، وتبسيط المرحلة الأولى مقارنة بنظام Marketplace مفتوح.

## ADR-003: الاتجاه البصري (Modern Luxury Editorial)
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:** اعتماد لوحة ألوان دافئة وهادئة:
  - Background: `#F5F1EA` (Warm Alabaster Sand)
  - Surface Alt: `#ECE5D8` (Soft Travertine)
  - Surface Elevated: `#FAF7F2` (Stone Linen)
  - Primary: `#2C352D` (Deep Olive Charcoal)
  - Secondary: `#264143` (Muted Deep Teal)
  - Accent: `#9E6240` (Burnished Amber / Copper)
  - Text Primary: `#231F1B` (Espresso Umber)
  - Text Secondary: `#695F55` (Warm Taupe)
  - Border: `#D8CFC2` (Sand Hairline)
- **الخطوط:** `IBM Plex Sans Arabic` + `Amiri` للعربية (RTL)، و `Inter` + `Cormorant Garamond` للإنجليزية (LTR)، مع تفعيل `tabular-nums` للأرقام والأسعار.
- **السبب:** الابتعاد عن كليشيه الأسود والذهبي، والأحمر، والبطاقات المكررة لصالح تجربة تحريرية حسّية وهادئة.

## ADR-004: المعمارية التقنية (Next.js App Router + Supabase)
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:** بناء Frontend و Server-side Logic داخل `Next.js App Router` مع `Supabase` (PostgreSQL, Auth, Storage, RLS, Edge Functions) ونشر على `Vercel`، بدون خادم Backend منفصل في هذه المرحلة.
- **السبب:** تقليل التعقيد التشغيلي مع الحفاظ على أعلى مستوى أمان عبر Server Components/Actions و RLS وحساب الأسعار والطلبات على السيرفر فقط.

## ADR-005: دقة الأسعار وحماية تاريخ الطلبات
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:**
  - تخزين المبالغ المالية بدقة `numeric(12, 3)` لدعم العملات ذات 3 خانات عشرية (`KWD`, `BHD`, `OMR`).
  - تخزين Snapshot للأسماء والأسعار والأحجام وسعر الصرف داخل `order_items` و `orders` لحظة الشراء.
  - تطبيق Soft Delete (`deleted_at`) على كيانات الكتالوج الأساسية (`brands`, `products`, `product_variants`).
- **السبب:** منع أخطاء التقريب المالي، وضمان عدم تأثر الفواتير التاريخية بأي تعديل أو حذف مستقبلي في الكتالوج.

## ADR-006: بيئة التطوير وأوامر التشغيل
- **التاريخ:** 2026-12-23
- **الحالة:** ✅ APPROVED
- **القرار:** استخدام VS Code + **Windows Terminal (PowerShell)** محليًا.

## قرارات معلّقة (Pending ADRs)
- **ADR-007 (Pending):** اعتماد عملة الأساس الداخلية (`SAR` مقابل `AED`).
- **ADR-008 (Pending):** اعتماد الشعار اللفظي (`Tagline`) النهائي.
- **ADR-009 (Pending):** اختيار مزودي الدفع والشحن النهائيين للخليج (يُحسم قبل Phase 4).