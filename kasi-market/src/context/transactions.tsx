/**
 * 🧾 Transactions store — everyone's past trades, shared with the whole app.
 *
 * Any screen calls `useTransactions()` to see the logged-in person's past
 * trades, record a new one (done automatically at checkout), read one by id,
 * sign their side of the agreement, or tweak the agreement wording before
 * signing.
 *
 * Saved on THIS phone (AsyncStorage), the same prototype approach as the cart,
 * accounts and group buys. Each device records its own side. When we switch on
 * the real backend later we swap the storage in this one file and the screens
 * won't change — and the two sides' signatures start syncing across phones.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { CurrencyCode } from '@/constants/currencies';
import { useAuth } from '@/context/auth';
import {
  buildDefaultTerms,
  type DealDetails,
  type Transaction,
  type TransactionItem,
  type TradeParty,
} from '@/data/transactions';

/** The details checkout (or the "Make a deal" flow) hands over to record a new trade. */
export type NewTradeInput = {
  currency: CurrencyCode;
  items: TransactionItem[];
  total: number;
  /** The other side (the seller / business the buyer traded with). */
  seller: { userId?: string; name: string; phone?: string };
  /** The meet & pay plan, when the trade came through "Make a deal". */
  deal?: DealDetails;
  /** The seller's own agreement terms for this product (folded into the terms). */
  sellerTerms?: string;
  /**
   * When set, the buyer's side is signed with this name at the moment the trade
   * is recorded. Used by card checkout, where the buyer signs the agreement
   * BEFORE paying (payment is the last step).
   */
  buyerSignature?: string;
};

type TransactionsContextValue = {
  /** The logged-in person's trades, newest first. */
  transactions: Transaction[];
  /**
   * Trades that need the current user's attention: they're a party but haven't
   * signed their side yet — i.e. someone wants to trade with them and is waiting.
   * These drive the notification badge and the "Needs your attention" section.
   */
  pending: Transaction[];
  loading: boolean;
  /** Record a completed trade (the current user is the buyer). Returns its id. */
  record: (input: NewTradeInput) => Promise<string | null>;
  getById: (id: string) => Transaction | undefined;
  /** Sign the current user's side of an agreement with their typed name. */
  sign: (id: string, signedName: string) => Promise<void>;
  /** Change the agreement wording (only allowed before anyone has signed). */
  updateTerms: (id: string, terms: string) => Promise<void>;
};

const TX_KEY = 'km_transactions_v1';

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

async function readAll(): Promise<Transaction[]> {
  try {
    const raw = await AsyncStorage.getItem(TX_KEY);
    return raw ? (JSON.parse(raw) as Transaction[]) : [];
  } catch {
    return [];
  }
}

export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [all, setAll] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setAll(await readAll());
      setLoading(false);
    })();
  }, []);

  const persist = async (next: Transaction[]) => {
    setAll(next);
    try {
      await AsyncStorage.setItem(TX_KEY, JSON.stringify(next));
    } catch {
      // ignore write failures in the prototype store
    }
  };

  const record: TransactionsContextValue['record'] = async (input) => {
    if (!user) return null;

    const buyer: TradeParty = {
      userId: user.id,
      name: user.name,
      role: 'buyer',
    };
    const seller: TradeParty = {
      userId: input.seller.userId,
      name: input.seller.name,
      phone: input.seller.phone,
      role: 'seller',
    };

    const signed = input.buyerSignature?.trim();
    const id = `tx-${Date.now()}`;
    const tx: Transaction = {
      id,
      createdAt: new Date().toISOString(),
      currency: input.currency,
      items: input.items,
      total: input.total,
      buyer,
      seller,
      deal: input.deal,
      agreement: {
        terms: buildDefaultTerms(
          input.items,
          input.total,
          input.currency,
          buyer.name,
          seller.name,
          input.deal,
          input.sellerTerms,
        ),
        buyer: signed
          ? {
              role: 'buyer',
              name: buyer.name,
              signed: true,
              signedName: signed,
              signedAt: new Date().toISOString(),
            }
          : { role: 'buyer', name: buyer.name, signed: false },
        seller: { role: 'seller', name: seller.name, signed: false },
      },
    };

    await persist([tx, ...all]);
    return id;
  };

  const sign: TransactionsContextValue['sign'] = async (id, signedName) => {
    if (!user) return;
    const typed = signedName.trim();
    if (!typed) return;

    const next = all.map((tx) => {
      if (tx.id !== id) return tx;
      // Which side is the logged-in person on this trade?
      const role = tx.seller.userId === user.id ? 'seller' : 'buyer';
      const stamp = {
        signedName: typed,
        signedAt: new Date().toISOString(),
        signed: true,
      };
      return {
        ...tx,
        agreement: {
          ...tx.agreement,
          [role]: { ...tx.agreement[role], ...stamp },
        },
      };
    });
    await persist(next);
  };

  const updateTerms: TransactionsContextValue['updateTerms'] = async (id, terms) => {
    const next = all.map((tx) => {
      if (tx.id !== id) return tx;
      // Locked once either side has signed, so the wording can't change under a signature.
      if (tx.agreement.buyer.signed || tx.agreement.seller.signed) return tx;
      return { ...tx, agreement: { ...tx.agreement, terms } };
    });
    await persist(next);
  };

  const value = useMemo<TransactionsContextValue>(() => {
    // Show the logged-in person the trades they're part of (either side).
    const mine = user
      ? all.filter(
          (tx) => tx.buyer.userId === user.id || tx.seller.userId === user.id,
        )
      : [];
    // Waiting on ME: I'm a party and my own side isn't signed yet.
    const pending = user
      ? mine.filter((tx) => {
          const myRole = tx.buyer.userId === user.id ? 'buyer' : 'seller';
          return !tx.agreement[myRole].signed;
        })
      : [];
    return {
      transactions: mine,
      pending,
      loading,
      record,
      getById: (id) => all.find((tx) => tx.id === id),
      sign,
      updateTerms,
    };
  }, [all, loading, user]);

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) {
    throw new Error('useTransactions must be used inside a <TransactionsProvider>');
  }
  return ctx;
}
