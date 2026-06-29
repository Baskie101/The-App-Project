/**
 * 🛒 The shopping cart — shared across the whole app.
 *
 * Any screen can call `useCart()` to read the cart or change it. The cart lives
 * in memory for this prototype (it resets when the app restarts). When we add a
 * real backend later, we just swap the storage here — screens won't change.
 */

import { createContext, useContext, useMemo, useState } from 'react';

import { DEFAULT_CURRENCY, type CurrencyCode } from '@/constants/currencies';
import { calculateFees, type FeeBreakdown } from '@/constants/fees';
import type { Listing } from '@/data/listings';

export type CartItem = {
  listing: Listing;
  quantity: number;
};

/** What happened when we tried to add something to the cart. */
export type AddResult = { ok: true } | { ok: false; reason: 'mixed-currency' };

type CartContextValue = {
  items: CartItem[];
  /** Total number of individual products in the cart (for the badge). */
  count: number;
  /** Sum of every item's price × quantity. */
  subtotal: number;
  /** The currency this cart is priced in (one currency per order). */
  currency: CurrencyCode;
  /** Full money split (service fee, your profit, seller payout, etc.). */
  fees: FeeBreakdown;
  add: (listing: Listing, quantity?: number) => AddResult;
  remove: (listingId: string) => void;
  setQuantity: (listingId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add: CartContextValue['add'] = (listing, quantity = 1) => {
    // One order = one currency. Block mixing (e.g. USD + ZAR) so totals stay correct.
    const cartCurrency = items[0]?.listing.currency;
    if (cartCurrency && cartCurrency !== listing.currency) {
      return { ok: false, reason: 'mixed-currency' };
    }
    setItems((prev) => {
      const existing = prev.find((i) => i.listing.id === listing.id);
      if (existing) {
        return prev.map((i) =>
          i.listing.id === listing.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...prev, { listing, quantity }];
    });
    return { ok: true };
  };

  const remove: CartContextValue['remove'] = (listingId) => {
    setItems((prev) => prev.filter((i) => i.listing.id !== listingId));
  };

  const setQuantity: CartContextValue['setQuantity'] = (listingId, quantity) => {
    if (quantity <= 0) {
      remove(listingId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.listing.id === listingId ? { ...i, quantity } : i)),
    );
  };

  const clear = () => setItems([]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce(
      (sum, i) => sum + i.listing.price * i.quantity,
      0,
    );
    return {
      items,
      count,
      subtotal,
      currency: items[0]?.listing.currency ?? DEFAULT_CURRENCY,
      fees: calculateFees(subtotal),
      add,
      remove,
      setQuantity,
      clear,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** Read or change the cart from any screen. */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a <CartProvider>');
  }
  return ctx;
}
