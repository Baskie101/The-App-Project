/**
 * 💰 HOW KASI MARKET MAKES MONEY
 * --------------------------------
 * This file is the heart of the business. It decides exactly how much YOU earn
 * every time someone buys something through the app.
 *
 * The model (a low, fair "split" — cheap-feeling for everyone):
 *
 *   1. A buyer pays the product price + a SMALL fee on top   (the buyer's share).
 *   2. The seller gives up a SMALL slice of their price      (the seller's share).
 *   3. Those two small shares added together = YOUR gross fee.
 *   4. A payment company (Stripe/PayPal) takes a cut to move the money.
 *   5. Whatever is left of your fee after that cut = your profit.
 *
 * Because the fee is SPLIT, each side only sees a tiny number, so it feels cheap
 * to both the buyer and the seller — while you still earn on every single sale.
 *
 * Right now payment is SIMULATED (no real money moves) so we can see the whole
 * flow. When you go live, these numbers feed straight into Stripe Connect.
 *
 * 👉 To change how much you make, edit the two rates below. Higher = you earn
 *    more but it costs buyers/sellers more; lower = cheaper for them, less for you.
 */

/** The buyer's share — added on top of the price. 0.05 = 5%. */
export const BUYER_FEE_RATE = 0.05;

/** The seller's share — taken out of their payout. 0.05 = 5%. */
export const SELLER_COMMISSION_RATE = 0.05;

/**
 * Smallest TOTAL fee you'll ever charge (buyer share + seller share), so tiny
 * orders still cover the payment company's flat cost. In Rand.
 */
export const MIN_SERVICE_FEE = 3;

/**
 * What the payment processor (e.g. Stripe) charges to move the money.
 * These are realistic South-African-ish defaults — change them to match
 * whichever processor you sign up with. Used only to ESTIMATE your profit.
 */
export const PROCESSING_RATE = 0.029; // 2.9% of the total charged
export const PROCESSING_FLAT = 3; // + R3 per transaction

export type FeeBreakdown = {
  /** Sum of the product prices (before any fees). */
  subtotal: number;
  /** The buyer's small fee, added on top of the subtotal. */
  buyerFee: number;
  /** The seller's small slice, taken out of their payout. */
  sellerCommission: number;
  /** buyerFee + sellerCommission. THIS IS YOUR GROSS REVENUE. */
  serviceFee: number;
  /** What the buyer actually pays at checkout (subtotal + buyerFee). */
  buyerTotal: number;
  /** Estimated cut the payment company takes for processing buyerTotal. */
  processingFee: number;
  /** What the seller receives (subtotal − sellerCommission). */
  sellerPayout: number;
  /** Your actual profit after the processor takes its cut. */
  yourNet: number;
};

/** Round to whole Rand so the numbers stay friendly. */
const r = (n: number) => Math.round(n);

/**
 * Work out the full money split for an order subtotal.
 * Pure function (no side effects) so it's easy to test and reuse anywhere.
 */
export function calculateFees(subtotal: number): FeeBreakdown {
  const sellerCommission = r(subtotal * SELLER_COMMISSION_RATE);
  let buyerFee = r(subtotal * BUYER_FEE_RATE);

  // Make sure the two shares together clear the minimum (covers the flat bank
  // cost on very small orders). Any shortfall is added to the buyer's side.
  const shortfall = MIN_SERVICE_FEE - (buyerFee + sellerCommission);
  if (shortfall > 0) buyerFee += shortfall;

  const serviceFee = buyerFee + sellerCommission;
  const buyerTotal = subtotal + buyerFee;
  const processingFee = r(buyerTotal * PROCESSING_RATE + PROCESSING_FLAT);
  const sellerPayout = subtotal - sellerCommission;
  const yourNet = serviceFee - processingFee;

  return {
    subtotal,
    buyerFee,
    sellerCommission,
    serviceFee,
    buyerTotal,
    processingFee,
    sellerPayout,
    yourNet,
  };
}

/* ────────────────────────────────────────────────────────────────────────────
 * 🚗 DELIVERY FEE — our cut when someone requests a delivery
 *
 * The person requesting a delivery sets what the DRIVER earns. Kasi Exchange adds
 * a small service fee on top — that fee is our profit. The driver always earns
 * exactly what was advertised; the requester pays the driver's pay + our fee.
 * One place to tune the rate (or zero it for a launch promo) and, later, to
 * collect it for real through a payment provider.
 * ──────────────────────────────────────────────────────────────────────────── */

/** Kasi Exchange keeps this share of the driver's pay as a service fee. 0.1 = 10%. */
export const DELIVERY_FEE_RATE = 0.1;

/** ...but never less than this, so tiny trips still earn us something (in Rand). */
export const DELIVERY_MIN_FEE = 5;

export type DeliveryFeeBreakdown = {
  /** What the driver earns for the trip (set by the requester). */
  driverPay: number;
  /** Our small service fee on top. THIS IS YOUR PROFIT on a delivery. */
  serviceFee: number;
  /** What the requester pays in total: driver pay + service fee. */
  requesterTotal: number;
};

/** Work out the delivery money split from the driver's pay. */
export function calculateDeliveryFees(driverPay: number): DeliveryFeeBreakdown {
  const pay = Math.max(0, r(driverPay));
  const serviceFee = pay === 0 ? 0 : Math.max(DELIVERY_MIN_FEE, r(pay * DELIVERY_FEE_RATE));
  return { driverPay: pay, serviceFee, requesterTotal: pay + serviceFee };
}
