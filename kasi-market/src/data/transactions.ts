/**
 * 🧾 Transactions & trade agreements — the shared shapes.
 *
 * A **Transaction** is a record of one completed trade: who was involved, what
 * was traded, how much, and when. Attached to it is an **Agreement** — a short
 * written record with a signature slot for each side (buyer and seller) so both
 * people can sign to say "yes, this is what we agreed". Kept so we can reopen it
 * later if there's ever a problem between the two people.
 *
 * For now these live on THIS phone (see the transactions context). Each device
 * captures its own side's signature; the two sides fully link once the shared
 * backend (Supabase) is switched on — the shapes here are already built for that
 * (each party carries an id and each signature is stamped independently).
 */

import { formatMoney, type CurrencyCode } from '@/constants/currencies';

export type TradeRole = 'buyer' | 'seller';

/** One side of a trade — the person buying or the person selling. */
export type TradeParty = {
  /** Filled in once we know the account; the backend will link both sides. */
  userId?: string;
  name: string;
  phone?: string;
  role: TradeRole;
};

/** One line of what was traded. */
export type TransactionItem = {
  title: string;
  quantity: number;
  /** Price per unit, in the transaction's currency. */
  price: number;
};

/** One side's signature on the agreement. */
export type Signature = {
  role: TradeRole;
  /** Whose signature slot this is. */
  name: string;
  /** What they typed to sign (their full name). Empty until signed. */
  signedName?: string;
  /** When they signed (ISO date string). Empty until signed. */
  signedAt?: string;
  signed: boolean;
};

/** The written agreement both sides can sign. */
export type Agreement = {
  /** The agreed terms, in plain words. Editable before signing. */
  terms: string;
  buyer: Signature;
  seller: Signature;
};

/** How the two sides will pay each other. */
export type PaymentMethod = 'cash-on-collection' | 'cash-on-delivery' | 'eft' | 'other';

/** Who moves the goods from seller to buyer. */
export type Fulfilment = 'buyer-collects' | 'seller-delivers' | 'delivery-runner';

/**
 * The "meet & pay" plan the buyer sets up before the agreement — where and when
 * the two people meet, how payment happens, and who does the delivery. This is
 * the one guided step between contacting a seller and signing the agreement.
 */
export type DealDetails = {
  /** Where they'll meet, in plain words (e.g. "Maponya Mall entrance"). */
  meetPlace: string;
  /** When they'll meet, in plain words (e.g. "Saturday around 2pm"). */
  meetTime: string;
  payment: PaymentMethod;
  fulfilment: Fulfilment;
};

/** Human-friendly labels for each payment choice. */
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'cash-on-collection': 'Cash on collection',
  'cash-on-delivery': 'Cash on delivery',
  eft: 'EFT / bank transfer',
  other: 'Other (agreed between us)',
};

/** Human-friendly labels for who handles delivery. */
export const FULFILMENT_LABELS: Record<Fulfilment, string> = {
  'buyer-collects': 'Buyer collects it',
  'seller-delivers': 'Seller delivers it',
  'delivery-runner': 'A delivery runner brings it',
};

/** A completed trade plus its signable agreement. */
export type Transaction = {
  id: string;
  /** When the trade happened (ISO date string). */
  createdAt: string;
  currency: CurrencyCode;
  items: TransactionItem[];
  /** What the buyer paid in total. */
  total: number;
  buyer: TradeParty;
  seller: TradeParty;
  /** The meet & pay plan, when the trade came through the "Make a deal" flow. */
  deal?: DealDetails;
  agreement: Agreement;
};

/**
 * Build the starting agreement wording from the trade details. People can edit
 * this before they sign.
 */
export function buildDefaultTerms(
  items: TransactionItem[],
  total: number,
  currency: CurrencyCode,
  buyerName: string,
  sellerName: string,
  deal?: DealDetails,
  /** The seller's own terms for this product, added under their own heading. */
  sellerTerms?: string,
): string {
  const lines = items
    .map((i) => `• ${i.quantity} × ${i.title} — ${formatMoney(i.price * i.quantity, currency)}`)
    .join('\n');

  // When the trade came through "Make a deal", fold the meet & pay plan into
  // the agreement so it's part of what both people sign.
  const meetAndPay = deal
    ? [
        ``,
        `Meeting & payment:`,
        `• Where: ${deal.meetPlace}`,
        `• When: ${deal.meetTime}`,
        `• Payment: ${PAYMENT_LABELS[deal.payment]}`,
        `• Delivery: ${FULFILMENT_LABELS[deal.fulfilment]}`,
      ]
    : [];

  // The seller's own conditions for this product (if they set any).
  const sellerSection = sellerTerms?.trim()
    ? [``, `${sellerName}'s terms for this product:`, sellerTerms.trim()]
    : [];

  return [
    `This confirms a trade between ${buyerName} (buyer) and ${sellerName} (seller).`,
    ``,
    `Items:`,
    lines,
    ``,
    `Total agreed: ${formatMoney(total, currency)}`,
    ...meetAndPay,
    ...sellerSection,
    ``,
    `Both people agree the items above were traded as described, for the amount shown. The seller confirms the goods or services are as described; the buyer confirms payment. Both agree to sort out any problem in good faith, and that this signed record may be used as proof of what was agreed.`,
  ].join('\n');
}

/** True once BOTH sides have signed. */
export function isFullySigned(tx: Transaction): boolean {
  return tx.agreement.buyer.signed && tx.agreement.seller.signed;
}
