export type Locale = "ar" | "en";

export type CurrencyCode = "SAR" | "AED" | "KWD" | "QAR" | "BHD" | "OMR";

export type CountryCode = "SA" | "AE" | "KW" | "QA" | "BH" | "OM";

export interface CurrencyConfig {
  readonly code: CurrencyCode;
  readonly symbolAr: string;
  readonly symbolEn: string;
  readonly decimals: 2 | 3;
  readonly rateFromSar: number;
}

export interface MarketConfig {
  readonly countryCode: CountryCode;
  readonly nameAr: string;
  readonly nameEn: string;
  readonly currency: CurrencyCode;
  readonly callingCode: string;
}

export const BASE_CURRENCY: CurrencyCode = "SAR";

/**
 * Fallback reference exchange rates relative to 1 SAR.
 * NOTE: In Phase 2+, live rates will be loaded from the Supabase `currencies` table.
 * Final checkout totals are ALWAYS calculated server-side.
 */
export const CURRENCIES: Readonly<Record<CurrencyCode, CurrencyConfig>> = {
  SAR: { code: "SAR", symbolAr: "ر.س", symbolEn: "SAR", decimals: 2, rateFromSar: 1 },
  AED: { code: "AED", symbolAr: "د.إ", symbolEn: "AED", decimals: 2, rateFromSar: 0.979 },
  KWD: { code: "KWD", symbolAr: "د.ك", symbolEn: "KWD", decimals: 3, rateFromSar: 0.082 },
  QAR: { code: "QAR", symbolAr: "ر.ق", symbolEn: "QAR", decimals: 2, rateFromSar: 0.971 },
  BHD: { code: "BHD", symbolAr: "د.ب", symbolEn: "BHD", decimals: 3, rateFromSar: 0.1 },
  OMR: { code: "OMR", symbolAr: "ر.ع", symbolEn: "OMR", decimals: 3, rateFromSar: 0.103 },
} as const;

export const GCC_MARKETS: readonly MarketConfig[] = [
  { countryCode: "SA", nameAr: "المملكة العربية السعودية", nameEn: "Saudi Arabia", currency: "SAR", callingCode: "+966" },
  { countryCode: "AE", nameAr: "الإمارات العربية المتحدة", nameEn: "United Arab Emirates", currency: "AED", callingCode: "+971" },
  { countryCode: "KW", nameAr: "الكويت", nameEn: "Kuwait", currency: "KWD", callingCode: "+965" },
  { countryCode: "QA", nameAr: "قطر", nameEn: "Qatar", currency: "QAR", callingCode: "+974" },
  { countryCode: "BH", nameAr: "البحرين", nameEn: "Bahrain", currency: "BHD", callingCode: "+973" },
  { countryCode: "OM", nameAr: "سلطنة عُمان", nameEn: "Oman", currency: "OMR", callingCode: "+968" },
] as const;

export function isCurrencyCode(value: string): value is CurrencyCode {
  return value in CURRENCIES;
}

export function roundCurrency(amount: number, currency: CurrencyCode): number {
  const factor = 10 ** CURRENCIES[currency].decimals;
  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

export function convertFromSar(
  amountInSar: number,
  targetCurrency: CurrencyCode,
  rateOverride?: number,
): number {
  if (targetCurrency === BASE_CURRENCY) {
    return roundCurrency(amountInSar, BASE_CURRENCY);
  }
  const rate = rateOverride ?? CURRENCIES[targetCurrency].rateFromSar;
  return roundCurrency(amountInSar * rate, targetCurrency);
}

export function formatPrice(
  amountInTargetCurrency: number,
  currency: CurrencyCode,
  locale: Locale,
): string {
  const config = CURRENCIES[currency];
  const rounded = roundCurrency(amountInTargetCurrency, currency);
  const formattedNumber = new Intl.NumberFormat(
    locale === "ar" ? "ar-SA-u-nu-latn" : "en-US",
    {
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    },
  ).format(rounded);

  const symbol = locale === "ar" ? config.symbolAr : config.symbolEn;
  return locale === "ar" ? `${formattedNumber} ${symbol}` : `${symbol} ${formattedNumber}`;
}