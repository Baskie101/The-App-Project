/**
 * 🌍 Currencies — so sellers anywhere in the world can price in their own money.
 *
 * Each seller picks the currency they sell in. We store the currency CODE
 * (e.g. "USD") on every listing and format the number to look right for that
 * money (e.g. $12.00, R45, ₦5,000, €9,99).
 *
 * To support a new country, just add a line to CURRENCIES below.
 */

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'ZAR'
  | 'NGN'
  | 'KES'
  | 'GHS'
  | 'INR'
  | 'BRL'
  | 'PHP'
  | 'AUD'
  | 'CAD';

export type Currency = {
  code: CurrencyCode;
  symbol: string;
  /** Locale used to format numbers nicely (thousands separators, decimals). */
  locale: string;
  name: string;
  flag: string;
};

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar', flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', name: 'Euro', flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British Pound', flag: '🇬🇧' },
  ZAR: { code: 'ZAR', symbol: 'R', locale: 'en-ZA', name: 'South African Rand', flag: '🇿🇦' },
  NGN: { code: 'NGN', symbol: '₦', locale: 'en-NG', name: 'Nigerian Naira', flag: '🇳🇬' },
  KES: { code: 'KES', symbol: 'KSh', locale: 'en-KE', name: 'Kenyan Shilling', flag: '🇰🇪' },
  GHS: { code: 'GHS', symbol: 'GH₵', locale: 'en-GH', name: 'Ghanaian Cedi', flag: '🇬🇭' },
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee', flag: '🇮🇳' },
  BRL: { code: 'BRL', symbol: 'R$', locale: 'pt-BR', name: 'Brazilian Real', flag: '🇧🇷' },
  PHP: { code: 'PHP', symbol: '₱', locale: 'en-PH', name: 'Philippine Peso', flag: '🇵🇭' },
  AUD: { code: 'AUD', symbol: 'A$', locale: 'en-AU', name: 'Australian Dollar', flag: '🇦🇺' },
  CAD: { code: 'CAD', symbol: 'C$', locale: 'en-CA', name: 'Canadian Dollar', flag: '🇨🇦' },
};

/**
 * 💱 Approximate exchange rates, expressed as "how many of this currency = 1 USD".
 *
 * These are ROUGH, fixed rates so shoppers can see prices in their own money while
 * browsing. They are NOT live market rates. Later we can swap this table for a live
 * feed (e.g. a daily rates API) without changing any screen — just update these
 * numbers or replace `RATES_PER_USD` with fetched values.
 */
export const RATES_PER_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  ZAR: 18.5,
  NGN: 1550,
  KES: 130,
  GHS: 15,
  INR: 83,
  BRL: 5.4,
  PHP: 57,
  AUD: 1.52,
  CAD: 1.37,
};

/**
 * Convert an amount from one currency into another using the rough rates above.
 * e.g. convertMoney(350, 'ZAR', 'USD') -> ~18.9 (350 Rand ≈ 19 dollars)
 */
export function convertMoney(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
): number {
  if (from === to) return amount;
  const fromRate = RATES_PER_USD[from] ?? 1;
  const toRate = RATES_PER_USD[to] ?? 1;
  // Take it to USD first, then into the target currency.
  return (amount / fromRate) * toRate;
}

/**
 * Convert AND format in one step, for showing a seller's price in the shopper's
 * chosen currency. Returns something like "≈ $19" when the currencies differ, or
 * the exact "R350" when they're the same (no estimate needed).
 */
export function formatMoneyIn(
  amount: number,
  from: CurrencyCode,
  displayIn: CurrencyCode,
): string {
  if (from === displayIn) return formatMoney(amount, from);
  const converted = convertMoney(amount, from, displayIn);
  return `≈ ${formatMoney(converted, displayIn)}`;
}

/** The list, as an array, for pickers. */
export const CURRENCY_LIST: Currency[] = Object.values(CURRENCIES);

/** The currency new sellers get by default (until they change it). */
export const DEFAULT_CURRENCY: CurrencyCode = 'USD';

/** Is this a known currency code? */
export function isCurrencyCode(value: string): value is CurrencyCode {
  return value in CURRENCIES;
}

/**
 * Format an amount the right way for its currency.
 * e.g. formatMoney(45, 'ZAR') -> "R45",  formatMoney(12.5, 'USD') -> "$12.50"
 */
export function formatMoney(amount: number, code: CurrencyCode): string {
  const c = CURRENCIES[code] ?? CURRENCIES[DEFAULT_CURRENCY];
  try {
    return new Intl.NumberFormat(c.locale, {
      style: 'currency',
      currency: c.code,
      // Whole numbers show no cents (R45), fractional amounts show cents ($12.50).
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Fallback if a device doesn't support this locale.
    return `${c.symbol}${amount.toLocaleString()}`;
  }
}
