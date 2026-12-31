# IMPLEMENTATION_STATUS.md — ATHAR (أثر)

> المرجع المركزي لمتابعة تقدم المشروع، الملفات، القرارات المفتوحة، ومعايير الإنجاز.
> الاسم التجاري المعتمد: **أثر / ATHAR**

## 1. ملخص المراحل (Project Phases)

| المرحلة | الوصف | الحالة | ملاحظات |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Discovery & Product Design | ✅ COMPLETED | تم اعتماد اسم ATHAR والهوية والمعمارية |
| **Phase 1** | Brand & Design System | ⏳ IN PROGRESS | التوثيق الأساسي ثم Design Tokens والمكونات |
| **Phase 2** | Backend Foundation | ⬜ NOT STARTED | Next.js، Supabase، Schema، Auth، RLS، Roles |
| **Phase 3** | Core Storefront | ⬜ NOT STARTED | الرئيسية، العلامات، المجموعات، المنتج، الفلاتر، Fragrance Finder |
| **Phase 4** | Commerce | ⬜ NOT STARTED | السلة، Checkout، الحساب، الطلبات، Payment/Shipping Abstraction |
| **Phase 5** | Admin Dashboard | ⬜ NOT STARTED | لوحة الإدارة الكاملة + Roles + Audit Logs |
| **Phase 6** | Finalization & Launch | ⬜ NOT STARTED | الاختبارات، الأمان، الأداء، SEO، النشر، Demo Data |

## 2. قرارات معلّقة (Open Decisions)

- [x] **الاسم التجاري النهائي:** `أثر / ATHAR`
- [ ] **الشعار اللفظي (Tagline):** اختيار خيار من الـ 5 أو تعديله
- [ ] **عملة الأساس الداخلية:** `SAR` أم `AED`
- [ ] **مزود الدفع والشحن للخليج:** يُحسم قبل Phase 4 بعد مقارنة التغطية والرسوم

## 3. وثائق المشروع الإلزامية (Required Documentation)

- [x] `docs/IMPLEMENTATION_STATUS.md` — تم الإنشاء
- [ ] `docs/DECISIONS_LOG.md`
- [ ] `docs/PROJECT_OVERVIEW.md`
- [ ] `docs/BRAND_GUIDELINES.md`
- [ ] `docs/DESIGN_SYSTEM.md`
- [ ] `docs/ARCHITECTURE.md`
- [ ] `docs/DATABASE_SCHEMA.md`
- [ ] `docs/SECURITY.md`
- [ ] `docs/API_AND_SERVER_ACTIONS.md`
- [ ] `docs/TESTING.md`
- [ ] `docs/DEPLOYMENT.md`

## 4. قواعد العمل الصارمة

- ملف واحد في كل خطوة + انتظار `DONE` قبل الخطوة التالية.
- بيئة التشغيل: VS Code + Windows Terminal (PowerShell).
- TypeScript Strict Mode — **ممنوع `any` مطلقًا**.
- لا تكاملات أو بيانات وهمية تُعرض كتكاملات حقيقية.
- حساب أسعار الطلبات والكوبونات والضرائب **على السيرفر فقط**.
- عدم وضع `SERVICE_ROLE_KEY` في الـ Client أبدًا.
- استخدام `numeric(12, 3)` للأسعار لدعم KWD / BHD / OMR (3 خانات عشرية).
- حفظ Snapshots للطلبات في `order_items` و Soft Delete في الكتالوج.

## 5. سجل الخطوات المنجزة

| الخطوة | الملف / الإجراء | المرحلة | الحالة |
| :--- | :--- | :--- | :--- |
| 0.1 | إعداد تصور Phase 0 + Moodboard و Art Direction | Phase 0 | ✅ |
| 0.2 | اعتماد الاسم التجاري `ATHAR / أثر` | Phase 0 | ✅ |
| 1.1 | إنشاء مجلد `athar` وملف `docs\IMPLEMENTATION_STATUS.md` | Phase 1 | ⏳ بانتظار DONE |