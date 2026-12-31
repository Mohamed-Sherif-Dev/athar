import type { Metadata } from "next";
import { FragranceFinderClient } from "@/components/catalog/FragranceFinderClient";
import { getActiveProducts } from "@/lib/queries/catalog";

export const metadata: Metadata = {
  title: "مكتشف العطور",
  description:
    "أجب عن 6 أسئلة بسيطة وسنساعدك على اكتشاف العطر الأنسب لشخصيتك من مجموعة أثَـر.",
};

export default async function FragranceFinderPage() {
  const products = await getActiveProducts(60);

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          استشارة عطرية تفاعلية
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          مكتشف العطور
        </h1>
        <p className="mt-3 text-sm leading-7 text-taupe">
          تعتمد التوصيات مباشرة على بيانات العطور الفعلية في أثَـر — الجنس،
          العائلة العطرية، التركيز، الطابع، المناسبة، والميزانية.
        </p>
      </header>

      <FragranceFinderClient products={products} />
    </main>
  );
}