-- ============================================================================
-- ATHAR (أثر) — Rich Demo Seed Data (is_demo = true for Brands & Products)
-- Idempotent: safe to re-run without creating duplicates.
-- ============================================================================

-- 1. Currencies (Reference rates relative to 1 SAR — update live in Admin later)
insert into public.currencies (code, name_ar, name_en, symbol_ar, symbol_en, decimals, rate_from_sar, is_base, is_active)
values
  ('SAR', 'ريال سعودي', 'Saudi Riyal', 'ر.س', 'SAR', 2, 1.000000, true, true),
  ('AED', 'درهم إماراتي', 'UAE Dirham', 'د.إ', 'AED', 2, 0.979000, false, true),
  ('KWD', 'دينار كويتي', 'Kuwaiti Dinar', 'د.ك', 'KWD', 3, 0.082000, false, true),
  ('QAR', 'ريال قطري', 'Qatari Riyal', 'ر.ق', 'QAR', 2, 0.971000, false, true),
  ('BHD', 'دينار بحريني', 'Bahraini Dinar', 'د.ب', 'BHD', 3, 0.100000, false, true),
  ('OMR', 'ريال عماني', 'Omani Rial', 'ر.ع', 'OMR', 3, 0.103000, false, true)
on conflict (code) do nothing;

-- 2. GCC Countries
insert into public.countries (code, name_ar, name_en, currency_code, calling_code, vat_rate, is_active, sort_order)
values
  ('SA', 'المملكة العربية السعودية', 'Saudi Arabia', 'SAR', '+966', 15.00, true, 1),
  ('AE', 'الإمارات العربية المتحدة', 'United Arab Emirates', 'AED', '+971', 5.00, true, 2),
  ('KW', 'الكويت', 'Kuwait', 'KWD', '+965', 0.00, true, 3),
  ('QA', 'قطر', 'Qatar', 'QAR', '+974', 0.00, true, 4),
  ('BH', 'البحرين', 'Bahrain', 'BHD', '+973', 10.00, true, 5),
  ('OM', 'سلطنة عُمان', 'Oman', 'OMR', '+968', 5.00, true, 6)
on conflict (code) do nothing;

-- 3. Fragrance Families
insert into public.fragrance_families (slug, name_ar, name_en, description_ar, description_en, accent_hex, sort_order)
values
  ('oud', 'العود', 'Oud', 'نفحات خشبية عميقة ودخانية مستوحاة من التراث الشرقي الأصيل.', 'Deep, smoky agarwood accords rooted in Middle Eastern heritage.', '#5C3D2E', 1),
  ('amber', 'العنبر', 'Amber', 'دفء راتنجي ناعم يمتزج بالفانيليا واللبان لثبات طويل.', 'Warm resinous blends layered with vanilla and labdanum.', '#9E6240', 2),
  ('woody', 'الأخشاب', 'Woody', 'توازنات راقية من الصندل والأرز ونجيل الهند.', 'Refined compositions of sandalwood, cedar, and vetiver.', '#4E4439', 3),
  ('floral', 'الأزهار', 'Floral', 'باقات زهرية شفافة من الورد والياسمين والسوسن.', 'Translucent floral bouquets of rose, jasmine, and iris.', '#8B6870', 4),
  ('citrus', 'الحمضيات', 'Citrus', 'إشراقة منعشة من البرغموت والماندرين في الصباحات الصافية.', 'Crisp, sunlit openings of bergamot and mandarin.', '#B08A3C', 5),
  ('fresh', 'المنعشة', 'Fresh', 'نفحات مائية وهوائية نقية تمنح حضورًا خفيفًا وأنيقًا.', 'Airy, mineral, and marine compositions for effortless clarity.', '#264143', 6),
  ('gourmand', 'الجورماند', 'Gourmand', 'لمسات دافئة من الفانيليا والتونكا واللوز المحمص.', 'Subtle edible warmth of vanilla, tonka, and toasted almond.', '#7A4F38', 7),
  ('aromatic', 'العطرية', 'Aromatic', 'أعشاب متوسطية وحرفية نظيفة من الخزامى والهيل.', 'Clean herbal clarity of lavender, sage, and cardamom.', '#2C352D', 8)
on conflict (slug) do nothing;

-- 4. Fragrance Notes (24 Notes)
insert into public.fragrance_notes (slug, name_ar, name_en, note_group)
values
  ('bergamot', 'برغموت', 'Bergamot', 'citrus'),
  ('saffron', 'زعفران', 'Saffron', 'spice'),
  ('pink-pepper', 'فلفل وردي', 'Pink Pepper', 'spice'),
  ('cardamom', 'هيل', 'Cardamom', 'spice'),
  ('mandarin', 'ماندرين', 'Mandarin', 'citrus'),
  ('sea-salt', 'ملح البحر', 'Sea Salt', 'fresh'),
  ('rose', 'ورد طائفي', 'Taif Rose', 'floral'),
  ('jasmine', 'ياسمين سامباك', 'Jasmine Sambac', 'floral'),
  ('iris', 'سوسن', 'Iris', 'floral'),
  ('incense', 'لبان عُماني', 'Omani Frankincense', 'resin'),
  ('neroli', 'نيرولي', 'Neroli', 'floral'),
  ('lavender', 'خزامى', 'Lavender', 'aromatic'),
  ('agarwood', 'عود كمبودي', 'Agarwood (Oud)', 'wood'),
  ('amber', 'عنبر', 'Amber', 'resin'),
  ('sandalwood', 'خشب الصندل', 'Sandalwood', 'wood'),
  ('cedarwood', 'خشب الأرز', 'Cedarwood', 'wood'),
  ('patchouli', 'باتشولي', 'Patchouli', 'wood'),
  ('vetiver', 'نجيل الهند', 'Vetiver', 'wood'),
  ('vanilla', 'فانيليا مدغشقر', 'Madagascar Vanilla', 'gourmand'),
  ('tonka', 'حبوب التونكا', 'Tonka Bean', 'gourmand'),
  ('musk', 'مسك أبيض', 'White Musk', 'musk'),
  ('leather', 'جلد مدبوغ', 'Suede Leather', 'leather'),
  ('ambergris', 'عنبر الحوت', 'Ambergris', 'marine'),
  ('labdanum', 'لابدانوم', 'Labdanum', 'resin')
on conflict (slug) do nothing;

-- 5. Categories / Collections (10 Collections)
insert into public.product_categories (slug, name_ar, name_en, description_ar, description_en, is_featured, sort_order)
values
  ('men', 'عطور رجالية', 'Men’s Fragrances', 'تركيبات ذات شخصية واضحة وحضور متزن.', 'Compositions with defined character and poised presence.', true, 1),
  ('women', 'عطور نسائية', 'Women’s Fragrances', 'إبداعات حسية تجمع الرقة والعمق.', 'Sensory creations uniting delicacy and depth.', true, 2),
  ('unisex', 'للجنسين', 'Unisex', 'عطور تتجاوز القوالب التقليدية لتعبّر عن الشخصية.', 'Fragrances beyond convention, shaped by skin and mood.', true, 3),
  ('niche', 'عطور النيش', 'Niche Perfumes', 'إصدارات مستقلة نادرة بمكونات استثنائية.', 'Rare independent releases crafted from exceptional raw materials.', true, 4),
  ('oriental', 'العطور الشرقية', 'Oriental Fragrances', 'عود، عنبر، بخور، وتوابل دافئة.', 'Oud, amber, incense, and warm heritage spices.', true, 5),
  ('woody', 'العطور الخشبية', 'Woody Fragrances', 'صندل وأرز وباتشولي بهدوء معماري.', 'Sandalwood, cedar, and patchouli with architectural calm.', false, 6),
  ('fresh', 'العطور المنعشة', 'Fresh Fragrances', 'حمضيات نقية ونفحات هوائية لكل يوم.', 'Crisp citrus and mineral air for daily clarity.', false, 7),
  ('floral', 'العطور الزهرية', 'Floral Fragrances', 'أزهار منتقاة بلمسات عصرية غير تقليدية.', 'Curated florals interpreted with modern restraint.', false, 8),
  ('best-sellers', 'الأكثر مبيعًا', 'Best Sellers', 'أكثر العطور اختيارًا من عملاء أثَـر.', 'Most cherished selections across ATHAR.', true, 9),
  ('gift-sets', 'مجموعات الهدايا', 'Gift Sets', 'إصدارات مختارة بتغليف إهداء فاخر.', 'Curated editions presented for meaningful gifting.', true, 10)
on conflict (slug) do nothing;

-- 6. Demo Fragrance Houses (6 Brands — clearly marked is_demo = true)
insert into public.brands (slug, name_ar, name_en, short_bio_ar, short_bio_en, story_ar, story_en, origin_country_ar, origin_country_en, founded_year, is_niche, is_featured, is_demo, sort_order)
values
  ('maison-sadem', 'دار سَديم', 'Maison Sadem', 'دار نيش تستلهم عطورها من تلاقي الضباب الفرنسي بالخشب الشرقي.', 'A niche house exploring the dialogue between Grasse mist and Eastern woods.', 'بيانات تجريبية: تأسست دار سَديم كمختبر عطري صغير يركز على استخلاص المواد الخام بتركيزات عالية وبأسلوب تحريري هادئ.', 'Demo Brand: Maison Sadem is an illustrative niche atelier focused on high-concentration botanical extracts and serene minimalism.', 'فرنسا', 'France', 2018, true, true, true, 1),
  ('wadi-al-oud', 'وادي العود', 'Wadi Al Oud', 'إرث عُماني معاصر يحتفي باللبان والعود المعتّق.', 'Contemporary Omani heritage celebrating aged oud and sacred frankincense.', 'بيانات تجريبية: تمزج دار وادي العود بين خامات جبال ظفار التقليدية وخطوط العطور الأوروبية النظيفة.', 'Demo Brand: Wadi Al Oud bridges Dhofar resins and traditional oud with clean European structure.', 'سلطنة عُمان', 'Oman', 2015, true, true, true, 2),
  ('armant-atelier', 'آرْمَنت أتيليه', 'Armant Atelier', 'تصميم إيطالي متقن لعطور الأخشاب والحمضيات الدافئة.', 'Italian craftsmanship tailored to warm woods and sunlit citrus.', 'بيانات تجريبية: تستمد آرمنت أتيليه إلهامها من العمارة الحجرية لميلانو وتفاصيل الجلود الناعمة.', 'Demo Brand: Armant Atelier draws from Milanese travertine architecture and supple leatherwork.', 'إيطاليا', 'Italy', 2016, false, true, true, 3),
  ('celine-nord', 'سِيلين نُور', 'Céline Nord', 'فلسفة إسكندنافية نقية لعطور منعشة وشفافة.', 'Scandinavian restraint distilled into crisp, mineral fragrances.', 'بيانات تجريبية: تبتكر سيلين نور عطورًا شفافة تحتفي بالهواء النقي، ملح البحر، والأخشاب الفاتحة.', 'Demo Brand: Céline Nord crafts luminous scents celebrating sea air, salt, and pale woods.', 'الدنمارك', 'Denmark', 2020, true, true, true, 4),
  ('batoul-fleur', 'بَتول فُلُور', 'Batoul Fleur', 'رؤية شاعرية للورد الطائفي والأزهار النادرة.', 'A poetic vision of Taif rose and rare nocturnal blooms.', 'بيانات تجريبية: تحتفي بتول فلور بالتوازن الرقيق بين بتلات الورد الدافئة ولمسات السوسن والمسك.', 'Demo Brand: Batoul Fleur celebrates the tender poise of Taif rose, iris butter, and clean musk.', 'فرنسا', 'France', 2019, true, true, true, 5),
  ('athar-private', 'أثَـر برايفت بلند', 'Athar Private Blend', 'مجموعة الدار الخاصة المصممة لذائقة الخليج.', 'The house private collection curated for Gulf sensibilities.', 'بيانات تجريبية: إصدارات محدودة مصممة لإبراز العمق والهدوء في المناسبات والمساءات الخليجية.', 'Demo Brand: Limited private blends crafted for poise and lasting presence across Gulf evenings.', 'السعودية', 'Saudi Arabia', 2024, true, true, true, 6)
on conflict (slug) do nothing;

-- 7. Seed 18 Curated Demo Products
with b as (select id, slug from public.brands),
     f as (select id, slug from public.fragrance_families)
insert into public.products (
  brand_id, primary_family_id, slug,
  name_ar, name_en,
  short_description_ar, short_description_en,
  description_ar, description_en,
  character_ar, character_en,
  occasion_ar, occasion_en,
  season_ar, season_en,
  gender, concentration, origin_style, intensity, longevity,
  is_niche, is_featured, is_best_seller, is_new_arrival, is_gift_set, is_demo, status, rating_avg, rating_count
)
select
  (select id from b where slug = v.brand_slug),
  (select id from f where slug = v.family_slug),
  v.slug,
  v.name_ar, v.name_en,
  v.short_ar, v.short_en,
  v.desc_ar, v.desc_en,
  v.char_ar, v.char_en,
  v.occ_ar, v.occ_en,
  v.season_ar, v.season_en,
  v.gender::public.product_gender,
  v.conc::public.fragrance_concentration,
  v.style::public.fragrance_origin_style,
  v.intensity, v.longevity,
  v.is_niche, v.is_featured, v.is_best_seller, v.is_new_arrival, v.is_gift_set, true, 'active'::public.product_status,
  v.rating_avg, v.rating_count
from (values
  ('wadi-al-oud', 'oud', 'dakhoun-al-majlis', 'دخون المجلس', 'Dakhoun Al Majlis',
   'عود كمبودي معتّق يلتقي باللبان العُماني والزعفران.', 'Aged Cambodian oud met with Omani frankincense and saffron.',
   'بيانات تجريبية: تركيبة مسائية مهيبة تبدأ بلمحة زعفران دافئة ثم تكشف عن قلب من اللبان العُماني وتستقر على عود كمبودي نقي.', 'Demo Product: A stately evening composition opening with saffron, revealing sacred Omani incense, and settling into pure agarwood.',
   'مهيب وهادئ', 'Stately & Calm', 'المساء والمناسبات الرسمية', 'Evening & Formal', 'الخريف والشتاء', 'Autumn & Winter',
   'unisex', 'Extrait', 'oriental', 5, 5, true, true, true, false, false, 4.90, 38),

  ('maison-sadem', 'amber', 'ambre-travertin', 'عنبر ترافرتين', 'Ambre Travertin',
   'عنبر حجري دافئ مع الفانيليا المدخنة واللابدانوم.', 'Warm mineral amber paired with smoked vanilla and labdanum.',
   'بيانات تجريبية: مستوحى من دفء الحجر الجيري عند الغروب، يوازن بين حلاوة الفانيليا الهادئة وراتنج اللابدانوم العميق.', 'Demo Product: Inspired by sunlit limestone at dusk, balancing dry vanilla warmth with deep resinous labdanum.',
   'دافئ ومخملي', 'Warm & Velvety', 'الأمسيات واللقاءات الخاصة', 'Intimate Evenings', 'الخريف والشتاء', 'Autumn & Winter',
   'unisex', 'EDP', 'fusion', 4, 4, true, true, true, false, false, 4.80, 29),

  ('armant-atelier', 'woody', 'cedro-milanese', 'سيدرو ميلانيزي', 'Cedro Milanese',
   'أخشاب الأرز الإيطالية مع نجيل الهند والبرغموت.', 'Italian cedarwood woven with earthy vetiver and bergamot.',
   'بيانات تجريبية: توقيع يومي راقٍ يجمع بين نظافة الحمضيات في الافتتاحية وصلابة خشب الأرز في القاعدة.', 'Demo Product: A tailored daily signature pairing crisp bergamot with architectural cedarwood.',
   'متزن وواثق', 'Poised & Architectural', 'العمل والنهار', 'Office & Daytime', 'طوال العام', 'All Seasons',
   'men', 'EDP', 'western', 3, 4, false, true, true, false, false, 4.70, 24),

  ('batoul-fleur', 'floral', 'rose-de-taif-blanc', 'روز دو طائف بلان', 'Rose de Taif Blanc',
   'ورد طائفي شفاف يحتضنه السوسن والمسك الأبيض.', 'Translucent Taif rose embraced by iris butter and white musk.',
   'بيانات تجريبية: قصيدة عطرية حديثة للورد الطائفي بعيدًا عن الثقل التقليدي، بلمسة بودرية ناعمة ومضيئة.', 'Demo Product: A luminous modern ode to Taif rose softened with powdery iris and clean musk.',
   'شاعري ومضيء', 'Poetic & Luminous', 'النهار والمناسبات النهارية', 'Daytime & Gatherings', 'الربيع والصيف', 'Spring & Summer',
   'women', 'EDP', 'fusion', 3, 4, true, true, true, false, false, 4.85, 31),

  ('celine-nord', 'fresh', 'sel-de-mer-nord', 'سيل دو مير نورد', 'Sel de Mer Nord',
   'ملح البحر، نيرولي أبيض، وخشب طافي نقي.', 'Sea salt, white neroli, and pale driftwood.',
   'بيانات تجريبية: إحساس هواء ساحلي بارد في صباح صافٍ، مثالي لأيام الصيف الخليجية الدافئة.', 'Demo Product: The sensation of cool coastal air at dawn, ideal for warm Gulf summers.',
   'نقي ومنعش', 'Crisp & Luminous', 'الاستخدام اليومي والسفر', 'Daily & Travel', 'الربيع والصيف', 'Spring & Summer',
   'unisex', 'EDT', 'western', 2, 3, true, true, false, true, false, 4.60, 18),

  ('athar-private', 'oud', 'athar-noir-sand', 'أثر ساند عود', 'Athar Sand Oud',
   'عود ناعم مع هيل أخضر وجلد مدبوغ دافئ.', 'Soft agarwood layered with green cardamom and supple suede.',
   'بيانات تجريبية: إصدار الدار الخاص الذي يعيد تعريف العود بأسلوب عصري ناعم يناسب جميع الفصول.', 'Demo Product: Our house private blend redefining agarwood with supple suede and green cardamom.',
   'ناعم ومعاصر', 'Refined & Modern', 'المناسبات المسائية', 'Evening Occasions', 'الخريف والشتاء', 'Autumn & Winter',
   'unisex', 'Extrait', 'fusion', 4, 5, true, true, true, true, false, 4.95, 42),

  ('maison-sadem', 'woody', 'santal-silencieux', 'صندل سيلونسيو', 'Santal Silencieux',
   'خشب الصندل الكريمي مع لمحة سوسن وأمبريت.', 'Creamy sandalwood brushed with powdery iris and ambrette.',
   'بيانات تجريبية: عطر الفخامة الصامتة — يلتصق بالبشرة بهدوء ويبقى حضوره لساعات طويلة.', 'Demo Product: Quiet luxury bottled — skin-close creamy sandalwood that lingers gently for hours.',
   'هادئ وحميمي', 'Quiet & Intimate', 'يومي ومساء هادئ', 'Everyday & Quiet Evenings', 'طوال العام', 'All Seasons',
   'unisex', 'Parfum', 'western', 2, 4, true, false, true, false, false, 4.75, 22),

  ('armant-atelier', 'citrus', 'bergamotto-solare', 'برغاموتو سولاري', 'Bergamotto Solare',
   'برغموت كالابريا مع ماندرين وإكليل الجبل.', 'Calabrian bergamot balanced with sunlit mandarin.',
   'بيانات تجريبية: طاقة صباحية أنيقة تفتتح اليوم بإشراقة طبيعية وتنتهي بخشب أرز نظيف.', 'Demo Product: Morning radiance opening with sunlit citrus and settling on clean cedar.',
   'حيوي ومشرق', 'Vibrant & Bright', 'الصباح والنهار', 'Morning & Casual', 'الصيف', 'Summer',
   'unisex', 'EDP', 'western', 2, 3, false, false, false, true, false, 4.55, 14),

  ('wadi-al-oud', 'amber', 'luban-al-sahraa', 'لبان الصحراء', 'Luban Al Sahraa',
   'لبان عُماني أبيض يلتقي بالعنبر والباتشولي.', 'White Omani frankincense meeting resinous amber and patchouli.',
   'بيانات تجريبية: احتفاء بالطقوس البخورية العُمانية في زجاجة عصرية متزنة.', 'Demo Product: A modern tribute to Omani incense rituals, balanced with amber and patchouli.',
   'بخوري وعميق', 'Incense-Rich & Deep', 'المناسبات الخاصة', 'Special Occasions', 'الشتاء', 'Winter',
   'unisex', 'Parfum', 'oriental', 4, 5, true, false, false, true, false, 4.82, 19),

  ('batoul-fleur', 'floral', 'jasmin-nocturne', 'ياسمين نوكتورن', 'Jasmin Nocturne',
   'ياسمين سامباك ليلي مع فلفل وردي وخشب صندل.', 'Night-blooming jasmine sambac with pink pepper and sandalwood.',
   'بيانات تجريبية: أنوثة دافئة وغير متكلفة تتألق بعد غروب الشمس.', 'Demo Product: Warm, effortless femininity crafted to unfold gracefully after sunset.',
   'حسي وناعم', 'Sensual & Soft', 'السهرة والعشاء', 'Dinner & Soirée', 'الربيع والخريف', 'Spring & Autumn',
   'women', 'EDP', 'fusion', 3, 4, true, true, false, false, false, 4.78, 21),

  ('celine-nord', 'aromatic', 'lavande-mineral', 'لافاندر مينيرال', 'Lavande Minérale',
   'خزامى فرنسية نقية مع هيل ونجيل الهند.', 'Pure French lavender sharpened with cardamom and vetiver.',
   'بيانات تجريبية: تفسير معماري جديد لعطور الفوجير الكلاسيكية.', 'Demo Product: An architectural reimagining of the classic aromatic fougère.',
   'نظيف وأنيق', 'Clean & Tailored', 'العمل والاستخدام اليومي', 'Work & Daily', 'طوال العام', 'All Seasons',
   'men', 'EDP', 'western', 3, 4, true, false, false, true, false, 4.65, 16),

  ('athar-private', 'gourmand', 'tonka-dore', 'تونكا دوريه', 'Tonka Dorée',
   'حبوب التونكا المحمصة مع فانيليا مدغشقر وعنبر.', 'Toasted tonka bean paired with Madagascar vanilla and amber.',
   'بيانات تجريبية: حلاوة متزنة وغير طاغية تمنح المساءات الشتوية دفئًا استثنائيًا.', 'Demo Product: Restrained sweetness bringing serene warmth to crisp winter nights.',
   'دافئ ومغلف', 'Warm & Enveloping', 'المساء والشتاء', 'Evening & Winter', 'الشتاء', 'Winter',
   'unisex', 'Parfum', 'fusion', 4, 5, true, false, true, false, false, 4.88, 27),

  ('armant-atelier', 'woody', 'cuoio-nobile', 'كويو نوبيل', 'Cuoio Nobile',
   'جلد مدبوغ فاخر مع زعفران وباتشولي داكن.', 'Supple suede leather infused with saffron and dark patchouli.',
   'بيانات تجريبية: عطر ذو طابع كلاسيكي عصري يليق بالبدلات المسائية والمناسبات الكبرى.', 'Demo Product: Tailored suede leather crafted for black-tie evenings and quiet authority.',
   'جلدي وواثق', 'Leathery & Confident', 'رسمي ومساء', 'Formal & Evening', 'الخريف والشتاء', 'Autumn & Winter',
   'men', 'Parfum', 'fusion', 4, 4, false, false, false, false, false, 4.72, 17),

  ('maison-sadem', 'floral', 'iris-de-pierre', 'إيريس دو بيير', 'Iris de Pierre',
   'سوسن باودري مع لمسات خشب الأرز والمسك.', 'Powdery iris sculpted over pale cedarwood and skin musk.',
   'بيانات تجريبية: نقاء فني يذكرنا بلمسة القماش الكتاني المصقول.', 'Demo Product: Artistic purity reminiscent of crisp pressed linen.',
   'أنيق وناعم', 'Refined & Powdery', 'النهار والعمل', 'Daytime & Studio', 'طوال العام', 'All Seasons',
   'women', 'EDP', 'western', 2, 4, true, false, false, true, false, 4.68, 12),

  ('wadi-al-oud', 'oud', 'majlis-saffron-reserve', 'مجلس زعفران ريزيرف', 'Majlis Saffron Reserve',
   'مقتطف نادر من الزعفران الأحمر والعود والعنبر.', 'Rare red saffron accord over aged oud and ambergris.',
   'بيانات تجريبية: إصدار حصري بتركيز Extrait لعشاق الثبات الاستثنائي والهوية الشرقية الفاخرة.', 'Demo Product: An exclusive Extrait edition built for remarkable longevity and presence.',
   'فخم ونادر', 'Opulent & Rare', 'الأعياد والمناسبات الكبرى', 'Celebrations & Galas', 'الشتاء', 'Winter',
   'unisex', 'Extrait', 'oriental', 5, 5, true, true, false, false, false, 4.92, 15),

  ('celine-nord', 'citrus', 'mandarine-claire', 'ماندرين كلير', 'Mandarine Claire',
   'ماندرين ناضر مع زهر البرتقال والمسك الشفاف.', 'Juicy mandarin layered over orange blossom and sheer musk.',
   'بيانات تجريبية: إشراقة منعشة بلا تعقيد تناسب الإهداء والاستخدام اليومي.', 'Demo Product: Effortless brightness ideal for everyday wear and gifting.',
   'منعش ولطيف', 'Bright & Effortless', 'النهار', 'Daytime', 'الربيع والصيف', 'Spring & Summer',
   'women', 'EDT', 'western', 2, 3, false, false, false, false, false, 4.50, 11),

  ('batoul-fleur', 'gourmand', 'vanille-botanique', 'فانيليا بوتانيك', 'Vanille Botanique',
   'فانيليا غير تقليدية ممزوجة بخشب الصندل والهيل.', 'Unconventional botanical vanilla warmed with sandalwood and cardamom.',
   'بيانات تجريبية: تبتعد عن السكرية المفرطة لتقدم فانيليا ناضجة وخشبية.', 'Demo Product: A grown-up, woody vanilla softened by green cardamom.',
   'دافئ ومتوازن', 'Warm & Balanced', 'المساء والطقس المعتدل', 'Evening & Mild Weather', 'الخريف والشتاء', 'Autumn & Winter',
   'women', 'EDP', 'fusion', 3, 4, true, false, false, false, false, 4.76, 19),

  ('athar-private', 'amber', 'athar-discovery-gift-set', 'مجموعة هدايا أثَـر المختارة', 'ATHAR Discovery Gift Set',
   'ثلاثية فاخرة من أبرز عطور الدار في صندوق إهداء.', 'A curated trio of signature house blends in presentation packaging.',
   'بيانات تجريبية: صندوق إهداء فاخر يضم 3 إصدارات مختارة (3 × 30ml) من عطور أثَـر الأكثر طلبًا.', 'Demo Product: Presentation gift box housing three 30ml selections from our signature blends.',
   'مثالي للإهداء', 'Gift-Ready Trio', 'الهدايا والمناسبات', 'Gifting & Celebrations', 'طوال العام', 'All Seasons',
   'unisex', 'EDP', 'fusion', 4, 4, true, true, true, true, true, 4.94, 34)
) as v(
  brand_slug, family_slug, slug,
  name_ar, name_en, short_ar, short_en, desc_ar, desc_en,
  char_ar, char_en, occ_ar, occ_en, season_ar, season_en,
  gender, conc, style, intensity, longevity,
  is_niche, is_featured, is_best_seller, is_new_arrival, is_gift_set,
  rating_avg, rating_count
)
on conflict (slug) do nothing;

-- 8. Product Variants (2 sizes per product = 36 Variants total)
insert into public.product_variants (product_id, sku, volume_ml, label_ar, label_en, price_sar, compare_at_sar, is_default, is_active, sort_order)
select
  p.id,
  upper(replace(p.slug, '-', '_')) || '_' || v.vol || 'ML',
  v.vol,
  v.label_ar,
  v.label_en,
  v.price_sar,
  v.compare_at_sar,
  v.is_default,
  true,
  v.sort_order
from public.products p
cross join lateral (
  values
    (
      case when p.is_gift_set then 90 else 50 end,
      case when p.is_gift_set then 'صندوق 3 × 30 مل' else '50 مل' end,
      case when p.is_gift_set then '3 × 30 ml Box' else '50 ml' end,
      case
        when p.is_gift_set then 890.000
        when p.concentration = 'Extrait' then 980.000
        when p.concentration = 'Parfum' then 760.000
        when p.concentration = 'EDT' then 460.000
        else 620.000
      end,
      case when p.is_gift_set then 1050.000 else null end,
      true,
      1
    ),
    (
      case when p.is_gift_set then 150 else 100 end,
      case when p.is_gift_set then 'صندوق خاص 3 × 50 مل' else '100 مل' end,
      case when p.is_gift_set then 'Collector 3 × 50 ml' else '100 ml' end,
      case
        when p.is_gift_set then 1350.000
        when p.concentration = 'Extrait' then 1450.000
        when p.concentration = 'Parfum' then 1120.000
        when p.concentration = 'EDT' then 690.000
        else 890.000
      end,
      case when p.is_best_seller then 1020.000 else null end,
      false,
      2
    )
) as v(vol, label_ar, label_en, price_sar, compare_at_sar, is_default, sort_order)
where p.is_demo = true
  and (v.compare_at_sar is null or v.compare_at_sar > v.price_sar)
on conflict (sku) do nothing;

-- 9. Inventory rows for all seeded variants (including realistic low-stock alerts!)
insert into public.inventory (variant_id, quantity_on_hand, quantity_reserved, low_stock_threshold)
select
  pv.id,
  case
    when row_number() over (order by pv.sku) % 9 = 0 then 3
    when row_number() over (order by pv.sku) % 7 = 0 then 4
    else 18 + (row_number() over (order by pv.sku) % 15)::integer
  end,
  0,
  5
from public.product_variants pv
on conflict (variant_id) do nothing;

-- 10. Link Products to Categories
insert into public.product_category_relations (product_id, category_id)
select p.id, c.id
from public.products p
join public.product_categories c on
  (c.slug = 'men' and p.gender = 'men')
  or (c.slug = 'women' and p.gender = 'women')
  or (c.slug = 'unisex' and p.gender = 'unisex')
  or (c.slug = 'niche' and p.is_niche = true)
  or (c.slug = 'best-sellers' and p.is_best_seller = true)
  or (c.slug = 'gift-sets' and p.is_gift_set = true)
  or (c.slug = 'oriental' and p.origin_style = 'oriental')
on conflict do nothing;

-- 11. Seed Fragrance Pyramid Notes (Top / Heart / Base) for key Demo products
insert into public.product_notes (product_id, note_id, position, sort_order)
select p.id, n.id, x.pos::public.note_position, x.ord
from (values
  ('dakhoun-al-majlis', 'saffron', 'top', 1),
  ('dakhoun-al-majlis', 'bergamot', 'top', 2),
  ('dakhoun-al-majlis', 'incense', 'heart', 1),
  ('dakhoun-al-majlis', 'rose', 'heart', 2),
  ('dakhoun-al-majlis', 'agarwood', 'base', 1),
  ('dakhoun-al-majlis', 'amber', 'base', 2),

  ('ambre-travertin', 'pink-pepper', 'top', 1),
  ('ambre-travertin', 'cardamom', 'top', 2),
  ('ambre-travertin', 'labdanum', 'heart', 1),
  ('ambre-travertin', 'amber', 'base', 1),
  ('ambre-travertin', 'vanilla', 'base', 2),

  ('cedro-milanese', 'bergamot', 'top', 1),
  ('cedro-milanese', 'lavender', 'heart', 1),
  ('cedro-milanese', 'cedarwood', 'base', 1),
  ('cedro-milanese', 'vetiver', 'base', 2),

  ('rose-de-taif-blanc', 'mandarin', 'top', 1),
  ('rose-de-taif-blanc', 'rose', 'heart', 1),
  ('rose-de-taif-blanc', 'iris', 'heart', 2),
  ('rose-de-taif-blanc', 'musk', 'base', 1),

  ('sel-de-mer-nord', 'sea-salt', 'top', 1),
  ('sel-de-mer-nord', 'neroli', 'heart', 1),
  ('sel-de-mer-nord', 'ambergris', 'base', 1),

  ('athar-noir-sand', 'cardamom', 'top', 1),
  ('athar-noir-sand', 'leather', 'heart', 1),
  ('athar-noir-sand', 'agarwood', 'base', 1),
  ('athar-noir-sand', 'sandalwood', 'base', 2)
) as x(product_slug, note_slug, pos, ord)
join public.products p on p.slug = x.product_slug
join public.fragrance_notes n on n.slug = x.note_slug
on conflict do nothing;

-- 12. Editorial Stories (Journal)
insert into public.editorial_stories (
  slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en,
  category_ar, category_en, reading_time_minutes, is_featured, is_published, published_at
)
values
  ('art-of-layering-oud', 'فن تنسيق العود والعنبر في المساءات الخليجية', 'The Art of Layering Oud and Amber',
   'كيف تبني أثرًا عطريًا متزنًا يجمع بين دفء اللبان وصفاء الورد.',
   'How to compose a balanced trail uniting sacred incense and translucent rose.',
   'محتوى تحريري تجريبي: يعتمد تنسيق العطور الفاخر على التدرج بين القاعدة الثقيلة كالعود أو اللبان وافتتاحية خفيفة كالبرغموت أو الورد الطائفي.',
   'Demo Editorial: Refined fragrance layering balances grounded bases such as oud or frankincense with luminous openings like bergamot or Taif rose.',
   'ثقافة العطر', 'Scent Culture', 5, true, true, timezone('utc', now())),

  ('understanding-concentrations', 'الفرق بين EDT و EDP و Extrait de Parfum', 'Understanding Fragrance Concentrations',
   'دليل عملي لاختيار التركيز المناسب لمناخ الخليج والمناسبة.',
   'A concise guide to choosing the right concentration for climate and occasion.',
   'محتوى تحريري تجريبي: تختلف التركيزات العطرية في نسبة الزيوت العطرية ونمط الفوحان، وليس فقط في الثبات.',
   'Demo Editorial: Concentrations differ in aromatic oil percentage and sillage profile, not solely longevity.',
   'أدلة الاختيار', 'Discovery Guides', 4, true, true, timezone('utc', now())),

  ('quiet-luxury-in-scent', 'الفخامة الهادئة: عطور تبقى قريبة من الذاكرة', 'Quiet Luxury in Modern Perfumery',
   'لماذا يتجه عشاق النيش نحو الصندل والسوسن والمسك النقي.',
   'Why niche collectors gravitate toward sandalwood, iris, and sheer musk.',
   'محتوى تحريري تجريبي: موجة العطور الحديثة تحتفي بالتوازن والهدوء البصري والحسي بعيدًا عن الصخب.',
   'Demo Editorial: Modern perfumery celebrates restraint, skin-close elegance, and sensory calm.',
   'حوارات الدار', 'House Notes', 6, false, true, timezone('utc', now()))
on conflict (slug) do nothing;