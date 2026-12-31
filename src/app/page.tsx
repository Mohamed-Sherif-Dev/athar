import Link from "next/link";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getActiveBrands, getActiveProducts } from "@/lib/queries/catalog";

export default async function HomePage() {
  const [brands, products] = await Promise.all([
    getActiveBrands(),
    getActiveProducts(18),
  ]);

  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 3);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const giftSet = products.find((p) => p.is_gift_set) ?? null;

  return (
    <main>
      {/* 1. Asymmetric Editorial Hero */}
      <section className="border-b border-hairline bg-sand">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-7">
            <Badge variant="amber">وجهة العطور المنتقاة · الخليج</Badge>
            <h1 className="font-editorial-ar mt-6 text-4xl leading-[1.2] font-bold text-olive sm:text-5xl lg:text-6xl">
              فن اكتشاف العطر
              <span className="mt-2 block text-amber">كما يستحق أن يُعاش</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-taupe">
              نجمع في أثَـر بين دور العطور العالمية الأيقونية وبيوت النيش
              النادرة في تجربة تحريرية هادئة، لنصل بك إلى توقيعك العطري القادم
              بكل ثقة ووضوح.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/products">
                <Button variant="primary" size="lg">
                  استكشف المجموعة
                </Button>
              </Link>
              <Link href="/fragrance-finder">
                <Button variant="outline" size="lg">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>جرّب مكتشف العطور</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Sculptural Visual Block */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] border border-hairline bg-travertine p-8">
              <div className="flex h-full flex-col justify-between border border-hairline/80 bg-gradient-to-br from-sand via-travertine to-amber/15 p-8">
                <div className="flex items-center justify-between text-xs text-taupe">
                  <span>إصدار الموسم</span>
                  <span dir="ltr" className="font-editorial-en tracking-[0.2em] uppercase">
                    No. 01
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="h-7 w-10 rounded-t-[2px] border border-olive/30 bg-olive" />
                  <div className="h-2 w-4 border-x border-olive/25 bg-sand" />
                  <div className="flex h-44 w-32 flex-col items-center justify-center border border-olive/25 bg-sand/75">
                    <span className="font-editorial-ar text-2xl font-bold text-olive">
                      أثَـر
                    </span>
                    <span
                      dir="ltr"
                      className="font-editorial-en mt-1 text-[10px] tracking-[0.28em] text-taupe uppercase"
                    >
                      ATHAR
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="font-editorial-ar text-lg text-olive">
                    عود · عنبر · حجر جيري
                  </p>
                  <p className="mt-1 text-xs text-taupe">
                    تصوير الحملة الرئيسي يُضاف في المرحلة التحريرية
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Manifesto Strip */}
      <section className="border-b border-hairline bg-linen">
        <div className="mx-auto max-w-3xl px-5 py-16 text-center md:py-20">
          <p className="font-editorial-ar text-2xl leading-relaxed text-olive md:text-3xl">
            «العطر ليس منتجًا عابرًا؛ إنه مساحة هادئة تلتقي فيها الذاكرة
            بالملمس والضوء.»
          </p>
          <p
            dir="ltr"
            className="font-editorial-en mt-4 text-sm tracking-[0.22em] text-taupe uppercase"
          >
            Quiet Luxury · Curated for the Middle East
          </p>
        </div>
      </section>

      {/* 3. Featured Brands */}
      <section className="border-b border-hairline bg-sand py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.18em] text-amber uppercase">
                دور العطور
              </p>
              <h2 className="font-editorial-ar mt-2 text-3xl font-bold text-olive">
                علامات منتقاة بعناية
              </h2>
            </div>
            <Link
              href="/brands"
              className="inline-flex items-center gap-2 border-b border-amber pb-1 text-sm font-medium text-amber transition-colors hover:text-amber-hover"
            >
              <span>جميع العلامات ({brands.length})</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="group bg-linen p-7 transition-colors hover:bg-travertine"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-editorial-ar text-xl font-bold text-olive group-hover:text-amber">
                      {brand.name_ar}
                    </h3>
                    <p
                      dir="ltr"
                      className="font-editorial-en text-sm tracking-wider text-taupe"
                    >
                      {brand.name_en}
                    </p>
                  </div>
                  <span className="text-[11px] text-taupe-light">
                    {brand.origin_country_ar}
                  </span>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-taupe">
                  {brand.short_bio_ar}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Bento Collections */}
      <section className="border-b border-hairline bg-travertine py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Link
              href="/collections/oriental"
              className="group flex min-h-72 flex-col justify-between border border-hairline bg-olive p-8 text-sand transition-colors hover:bg-olive-hover lg:col-span-7 lg:p-12"
            >
              <Badge variant="amber" className="w-fit border-sand/30 bg-sand/10 text-sand">
                مجموعة مختارة
              </Badge>
              <div>
                <h2 className="font-editorial-ar text-3xl font-bold md:text-4xl">
                  العطور الشرقية والعود
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-sand/75">
                  دفء اللبان العُماني، عمق العود المعتّق، والزعفران في تركيبات
                  معاصرة تليق بالمساءات الخليجية.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm text-sand underline-offset-4 group-hover:underline">
                  تصفح المجموعة
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            <div className="grid grid-cols-1 gap-5 lg:col-span-5">
              <Link
                href="/collections/niche"
                className="group flex flex-col justify-between border border-hairline bg-teal p-8 text-sand transition-colors hover:bg-teal/90"
              >
                <span className="text-xs tracking-wider text-sand/70">
                  إصدارات مستقلة
                </span>
                <div className="mt-6">
                  <h3 className="font-editorial-ar text-2xl font-bold">
                    عطور النيش النادرة
                  </h3>
                  <p className="mt-2 text-xs text-sand/75">
                    تركيبات فنية بتركيزات عالية وخامات استثنائية.
                  </p>
                </div>
              </Link>

              <Link
                href="/collections/fresh"
                className="group flex flex-col justify-between border border-hairline bg-linen p-8 text-olive transition-colors hover:bg-sand"
              >
                <span className="text-xs tracking-wider text-amber">
                  للنهار والصيف
                </span>
                <div className="mt-6">
                  <h3 className="font-editorial-ar text-2xl font-bold">
                    العطور المنعشة والحمضية
                  </h3>
                  <p className="mt-2 text-xs text-taupe">
                    برغموت، ملح البحر، ونيرولي بصفاء معماري خفيف.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      {bestSellers.length > 0 ? (
        <section className="border-b border-hairline bg-sand py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-amber uppercase">
                  الأكثر اختيارًا
                </p>
                <h2 className="font-editorial-ar mt-2 text-3xl font-bold text-olive">
                  مختارات أثَـر المميزة
                </h2>
              </div>
              <Link
                href="/collections/best-sellers"
                className="inline-flex items-center gap-2 border-b border-amber pb-1 text-sm font-medium text-amber"
              >
                <span>عرض الكل</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Dark Editorial Feature: Fragrance Finder */}
      <section className="border-b border-olive-hover bg-olive py-20 text-sand md:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 md:px-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-sand/70 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              تجربة تفاعلية
            </span>
            <h2 className="font-editorial-ar mt-4 text-3xl font-bold md:text-4xl">
              لم تحسم اختيارك بعد؟ دعنا نكتشف عطرك القادم معًا.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-sand/75">
              أجب عن 6 أسئلة هادئة حول ذائقتك العطرية، المناسبة، والميزانية،
              وسنقترح عليك مطابقات حقيقية من كتالوج أثَـر.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-left">
            <Link href="/fragrance-finder">
              <Button
                variant="outline"
                size="lg"
                className="border-sand text-sand hover:bg-sand hover:text-olive"
              >
                ابدأ مكتشف العطور
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. New Arrivals */}
      {newArrivals.length > 0 ? (
        <section className="border-b border-hairline bg-sand py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-amber uppercase">
                  إصدارات حديثة
                </p>
                <h2 className="font-editorial-ar mt-2 text-3xl font-bold text-olive">
                  وصل حديثًا إلى أثَـر
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 border-b border-amber pb-1 text-sm font-medium text-amber"
              >
                <span>كل العطور</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 8. Gift Selection Band */}
      {giftSet ? (
        <section className="bg-travertine py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 md:px-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <Badge variant="amber">فن الإهداء</Badge>
              <h2 className="font-editorial-ar mt-4 text-3xl font-bold text-olive md:text-4xl">
                {giftSet.name_ar}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-8 text-taupe">
                {giftSet.short_description_ar} — تجربة إهداء راقية تجمع أبرز
                توقيعات الدار في صندوق واحد.
              </p>
              <div className="mt-8">
                <Link href={`/products/${giftSet.slug}`}>
                  <Button variant="primary" size="lg">
                    اكتشف مجموعة الهدايا
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="max-w-sm lg:mr-auto">
                <ProductCard product={giftSet} />
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}