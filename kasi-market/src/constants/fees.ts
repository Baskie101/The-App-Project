/**
 * 💰 HOW KASI MARKET MAKES MONEY
 * --------------------------------
 * This file is the heart of the business. It decides exactly how much YOU earn
 * every time someone buys something through the app.
 *
 * The idea (the "marketplace" model used by Uber, Airbnb, Etsy, etc.):
 *
 *   1. A buyer pays for a product IN the app.
 *   2. We add a small "service fee" on top  ➜  this is YOUR money.
 *   3. The seller gets paid the product price.
 *   4. A payment company (Stripe/PayPal) takes a tiny cut for moving the money.
 *   5. Whatever is left of the service fee after that cut = your profit.
 *
 * Right now payment is SIMULATED (no real money moves) so we can see the whole
 * flow. When you're ready to go live, the same numbers below feed straight into
 * Stripe Connect's `application_fee_amount` — almost nothing here changes.
 *
 * 👉 To change how much you make, just edit SERVICE_FEE_RATE below.
 */

/** Your cut, as a fraction. 0.08 = 8% added on top of every order. */
export const SERVICE_FEE_RATE = 0.08;

/** Smallest fee you'll ever charge, so tiny orders are still worth it (in Rand). */
export const MIN_SERVICE_FEE = 3;

/**
 * What the payment processor (e.g. Stripe) charges to move the money.
 * These are realistic South-African-ish defaults — change them to match
 * whichever processor you sign up with. Used only to ESTIMATE your profit.
 */
export const PROCESSING_RATE = 0.029; // 2.9% of the total charged
export const PROCESSING_FLAT = 3; // + R3 per transaction

export type FeeBreakdown = {
  /** Sum of the product prices — this is what the seller is owed. */
  subtotal: number;
  /** The fee we add on top. THIS IS YOUR GROSS REVENUE. */
  serviceFee: number;
  /** What the buyer actually pays at checkout (subtotal + serviceFee). */
  buyerTotal: number;
  /** Estimated cut the payment company takes for processing buyerTotal. */
  processingFee: number;
  /** What the seller receives (the subtotal). */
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
  const serviceFee = r(Math.max(subtotal * SERVICE_FEE_RATE, MIN_SERVICE_FEE));
  const buyerTotal = subtotal + serviceFee;
  const processingFee = r(buyerTotal * PROCESSING_RATE + PROCESSING_FLAT);
  const sellerPayout = subtotal;
  const yourNet = serviceFee - processingFee;

  return {
    subtotal,
    serviceFee,
    buyerTotal,
    processingFee,
    sellerPayout,
    yourNet,
  };
}
