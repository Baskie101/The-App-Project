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
