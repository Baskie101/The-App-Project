/**
 * 💱 Display currency — the money the shopper wants to SEE prices in.
 *
 * Sellers still price in their own currency (that never changes). This is purely
 * about what the shopper sees while browsing. They pick it from the switcher in
 * the top-right corner, and we remember their choice for next time.
 *
 * Any screen can call `useCurrency()` to read the chosen currency or to format a
 * seller's price in it: `display(price, listing.currency)`.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  DEFAULT_CURRENCY,
  formatMoneyIn,
  isCurrencyCode,
  type CurrencyCode,
} from '@/constants/currencies';

const STORAGE_KEY = 'kasi.displayCurrency';

type CurrencyContextValue = {
  /** The currency the shopper wants to see prices in. */
  code: CurrencyCode;
  /** Change the display currency (and remember it for next time). */
  setCode: (code: CurrencyCode) => void;
  /** Format a seller's price in the chosen currency (adds "≈" when converted). */
  display: (amount: number, from: CurrencyCode) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [code, setCodeState] = useState<CurrencyCode>(DEFAULT_CURRENCY);

  // Load the saved choice once, when the app starts.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && isCurrencyCode(saved)) setCodeState(saved);
      })
      .catch(() => {
        // If storage isn't available we just fall back to the default currency.
      });
  }, []);

  const setCode = (next: CurrencyCode) => {
    setCodeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // Not fatal — the choice still applies for this session.
    });
  };

  const value = useMemo<CurrencyContextValue>(
    () => ({
      code,
      setCode,
      display: (amount, from) => formatMoneyIn(amount, from, code),
    }),
    [code],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

/** Read or change the shopper's display currency from any screen. */
export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used inside a <CurrencyProvider>');
  }
  return ctx;
}
