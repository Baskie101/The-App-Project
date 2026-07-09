/**
 * 🔒 Trade lock — the "finish what you started" gate.
 *
 * Kasi Exchange's safety rule: once you've started a trade and the only thing
 * left is YOUR signature, you can't do anything else in the app until you sign.
 * No browsing, no buying, no starting a second deal — one trade at a time.
 *
 * This sits above the whole app. Whenever the logged-in person has a trade
 * waiting on their signature, it covers everything with a single way out:
 * "Sign now", which takes them to that agreement. It hides itself while they're
 * actually on the agreement screen so they can sign, and lifts for good the
 * moment their side is signed.
 *
 * There's no deadlock: signing your side only needs your own name, so you can
 * always clear the lock yourself — you never wait on the other person for this.
 */

import { router, usePathname } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/constants/currencies';
import { useAuth } from '@/context/auth';
import { usePalette, type Palette } from '@/context/theme';
import { useTransactions } from '@/context/transactions';

export function TradeLockOverlay() {
  const { user } = useAuth();
  const { pending } = useTransactions();
  const pathname = usePathname();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  // Nothing waiting on you → no lock.
  if (!user || pending.length === 0) return null;

  // Let them through while they're on ANY of their unsigned trades' agreement
  // screens, so they can actually sign. Every other screen stays blocked.
  const onAPendingAgreement = pending.some(
    (tx) => pathname === `/transaction/${tx.id}`,
  );
  if (onAPendingAgreement) return null;

  // Otherwise steer them to the oldest one first (the list is newest-first).
  const target = pending[pending.length - 1];

  const youAreBuyer = target.buyer.userId === user.id;
  const other = youAreBuyer ? target.seller : target.buyer;
  const summary =
    target.items.length === 1
      ? target.items[0].title
      : `${target.items[0].title} + ${target.items.length - 1} more`;

  const more = pending.length - 1;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.emoji}>🔒</Text>
        <Text style={styles.title}>Finish your trade first</Text>
        <Text style={styles.body}>
          You’ve started a trade and only your signature is left. To keep buying
          and selling safe, please finish this one before doing anything else.
        </Text>

        <View style={styles.tradeBox}>
          <Text style={styles.tradeLabel}>
            {youAreBuyer ? 'Your deal with' : 'Waiting for you'}
          </Text>
          <Text style={styles.tradeName}>{other.name}</Text>
          <Text style={styles.tradeSummary}>
            {summary} · {formatMoney(target.total, target.currency)}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.signBtn, pressed && { opacity: 0.9 }]}
          onPress={() =>
            router.push({
              pathname: '/transaction/[id]',
              params: { id: target.id },
            })
          }>
          <Text style={styles.signText}>✍️  Sign now to continue</Text>
        </Pressable>

        {more > 0 ? (
          <Text style={styles.moreNote}>
            {more} more {more === 1 ? 'trade' : 'trades'} to sign after this one.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: p.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      // Sit above the whole navigation stack.
      zIndex: 1000,
      elevation: 1000,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: p.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: p.border,
      padding: 24,
      alignItems: 'center',
      gap: 10,
    },
    emoji: { fontSize: 44 },
    title: {
      fontSize: 20,
      fontWeight: '900',
      color: p.ink,
      textAlign: 'center',
    },
    body: {
      fontSize: 14,
      lineHeight: 21,
      color: p.inkSoft,
      textAlign: 'center',
    },
    tradeBox: {
      width: '100%',
      backgroundColor: p.surfaceMuted,
      borderRadius: 14,
      padding: 14,
      marginTop: 4,
      gap: 2,
    },
    tradeLabel: { fontSize: 12, fontWeight: '700', color: p.inkSoft },
    tradeName: { fontSize: 16, fontWeight: '900', color: p.ink },
    tradeSummary: { fontSize: 13, fontWeight: '600', color: p.inkSoft, marginTop: 2 },
    signBtn: {
      width: '100%',
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 6,
    },
    signText: { color: '#fff', fontWeight: '900', fontSize: 15 },
    moreNote: {
      fontSize: 12,
      color: p.inkSoft,
      textAlign: 'center',
      marginTop: 2,
    },
  });
