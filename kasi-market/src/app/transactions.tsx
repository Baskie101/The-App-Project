/**
 * 🧾 Trade History — every past trade the logged-in person was part of.
 *
 * Shows who they traded with, what the item was, how much, and when — plus
 * whether the trade agreement has been signed. Tap one to open the full record
 * and sign it.
 */

import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/constants/currencies';
import { useAuth } from '@/context/auth';
import { usePalette, type Palette } from '@/context/theme';
import { useTransactions } from '@/context/transactions';
import { isFullySigned, type Transaction } from '@/data/transactions';

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function TransactionsScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { user } = useAuth();
  const { transactions, pending, loading } = useTransactions();

  // The rest of the history, minus anything already shown up top as pending.
  const pendingIds = new Set(pending.map((tx) => tx.id));
  const others = transactions.filter((tx) => !pendingIds.has(tx.id));

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Log in to see your trades</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.push('/account')}>
          <Text style={styles.primaryBtnText}>Go to login</Text>
        </Pressable>
      </View>
    );
  }

  if (!loading && transactions.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>🧾</Text>
        <Text style={styles.emptyTitle}>No trades yet</Text>
        <Text style={styles.emptyText}>
          When you buy or trade something, it shows up here — who you traded with,
          what it was, how much, and the agreement you both sign.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      {/* 🔔 Notifications — trades where someone's waiting on you to sign. */}
      {pending.length > 0 ? (
        <>
          <View style={styles.attnHeader}>
            <Text style={styles.attnTitle}>🔔 Needs your attention</Text>
            <View style={styles.attnCountPill}>
              <Text style={styles.attnCountText}>{pending.length}</Text>
            </View>
          </View>
          {pending.map((tx) => (
            <AttentionRow key={tx.id} tx={tx} styles={styles} p={p} />
          ))}
        </>
      ) : null}

      {/* Everything else — the plain history. */}
      {others.length > 0 ? (
        <>
          {pending.length > 0 ? (
            <Text style={styles.sectionHeading}>All trades</Text>
          ) : null}
          {others.map((tx) => (
            <TradeRow key={tx.id} tx={tx} styles={styles} p={p} />
          ))}
        </>
      ) : null}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

/**
 * A highlighted notification for a trade that's waiting on the current user —
 * someone wants to trade with them, or the other side has already signed.
 */
function AttentionRow({
  tx,
  styles,
  p,
}: {
  tx: Transaction;
  styles: ReturnType<typeof makeStyles>;
  p: Palette;
}) {
  const { user } = useAuth();
  const youAreBuyer = tx.buyer.userId === user?.id;
  const other = youAreBuyer ? tx.seller : tx.buyer;
  const otherSigned = youAreBuyer
    ? tx.agreement.seller.signed
    : tx.agreement.buyer.signed;
  const summary =
    tx.items.length === 1
      ? tx.items[0].title
      : `${tx.items[0].title} + ${tx.items.length - 1} more`;

  // Headline depends on which side you're on and whether they've signed yet.
  const headline = youAreBuyer
    ? `Finish your deal with ${other.name}`
    : `${other.name} wants to buy from you`;
  const hint = otherSigned
    ? '✍️ They’ve signed — waiting for you'
    : 'Tap to review & sign the agreement';

  return (
    <Pressable
      style={({ pressed }) => [styles.attnCard, pressed && { opacity: 0.9 }]}
      onPress={() => router.push(`/transaction/${tx.id}`)}>
      <View style={styles.attnCardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.attnHeadline}>{headline}</Text>
          <Text style={styles.attnSummary}>
            {summary} · {formatMoney(tx.total, tx.currency)}
          </Text>
        </View>
        <View style={styles.attnDot} />
      </View>
      <Text style={styles.attnHint}>{hint}</Text>
    </Pressable>
  );
}

function TradeRow({
  tx,
  styles,
  p,
}: {
  tx: Transaction;
  styles: ReturnType<typeof makeStyles>;
  p: Palette;
}) {
  const { user } = useAuth();
  // Show the OTHER person's name — who you traded with.
  const youAreBuyer = tx.buyer.userId === user?.id;
  const other = youAreBuyer ? tx.seller : tx.buyer;
  const summary =
    tx.items.length === 1
      ? tx.items[0].title
      : `${tx.items[0].title} + ${tx.items.length - 1} more`;
  const signed = isFullySigned(tx);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
      onPress={() => router.push(`/transaction/${tx.id}`)}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.partyLabel}>
            {youAreBuyer ? 'Bought from' : 'Sold to'}
          </Text>
          <Text style={styles.partyName}>{other.name}</Text>
        </View>
        <Text style={styles.amount}>{formatMoney(tx.total, tx.currency)}</Text>
      </View>

      <Text style={styles.itemSummary}>{summary}</Text>

      <View style={styles.cardBottom}>
        <Text style={styles.date}>{formatDate(tx.createdAt)}</Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: signed ? p.green : p.primaryLight },
          ]}>
          <Text style={[styles.badgeText, { color: signed ? '#fff' : p.ink }]}>
            {signed ? '✓ Both signed' : 'Agreement pending'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: {
      padding: 16,
      gap: 12,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 12,
    },
    emptyEmoji: { fontSize: 44 },
    emptyTitle: { fontSize: 18, fontWeight: '900', color: p.ink },
    attnHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 2,
    },
    attnTitle: { fontSize: 16, fontWeight: '900', color: p.ink },
    attnCountPill: {
      backgroundColor: '#EF4444',
      minWidth: 20,
      height: 20,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    attnCountText: { color: '#fff', fontSize: 12, fontWeight: '900' },
    attnCard: {
      backgroundColor: p.primaryLight,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: p.primary,
      padding: 16,
      gap: 6,
    },
    attnCardTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    attnHeadline: { fontSize: 15, fontWeight: '900', color: p.ink },
    attnSummary: {
      fontSize: 13,
      fontWeight: '600',
      color: p.inkSoft,
      marginTop: 2,
    },
    attnDot: {
      width: 10,
      height: 10,
      borderRadius: 999,
      backgroundColor: '#EF4444',
      marginTop: 4,
    },
    attnHint: { fontSize: 13, fontWeight: '800', color: p.primary },
    sectionHeading: {
      fontSize: 13,
      fontWeight: '800',
      color: p.inkSoft,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginTop: 12,
      marginBottom: 2,
    },
    emptyText: {
      fontSize: 14,
      color: p.inkSoft,
      textAlign: 'center',
      lineHeight: 20,
    },
    card: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    cardTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    partyLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
    },
    partyName: {
      fontSize: 16,
      fontWeight: '900',
      color: p.ink,
      marginTop: 1,
    },
    amount: {
      fontSize: 16,
      fontWeight: '900',
      color: p.primary,
    },
    itemSummary: {
      fontSize: 14,
      color: p.ink,
      fontWeight: '600',
    },
    cardBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 2,
    },
    date: { fontSize: 13, color: p.inkSoft, fontWeight: '600' },
    badge: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    badgeText: { fontSize: 12, fontWeight: '800' },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 13,
      paddingHorizontal: 24,
      alignItems: 'center',
      marginTop: 4,
    },
    primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  });
