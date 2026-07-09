/**
 * 🧾 Trade Record — the full detail of one trade, with a signable agreement.
 *
 * Shows what was traded, who with, and how much. Below that is the agreement:
 * a short set of terms (editable until someone signs) and a signature slot for
 * each side. The logged-in person can sign THEIR slot. Kept so both people can
 * reopen it if there's ever a problem.
 *
 * Each phone captures its own side's signature. The two sides start syncing
 * across phones once the shared backend is switched on.
 */

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { formatMoney } from '@/constants/currencies';
import { useAuth } from '@/context/auth';
import { usePalette, type Palette } from '@/context/theme';
import { useTransactions } from '@/context/transactions';
import {
  FULFILMENT_LABELS,
  PAYMENT_LABELS,
  isFullySigned,
  type Signature,
} from '@/data/transactions';

function formatDateTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function TransactionDetailScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { getById, sign, updateTerms } = useTransactions();

  const tx = getById(String(id));

  const [signName, setSignName] = useState(user?.name ?? '');
  const [editing, setEditing] = useState(false);
  const [draftTerms, setDraftTerms] = useState('');

  if (!tx) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Trade not found</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const youAreBuyer = tx.buyer.userId === user?.id;
  const mySide: Signature = youAreBuyer ? tx.agreement.buyer : tx.agreement.seller;
  const canSignMine = !!user && !mySide.signed;
  const nobodySigned = !tx.agreement.buyer.signed && !tx.agreement.seller.signed;
  const bothSigned = isFullySigned(tx);

  const startEdit = () => {
    setDraftTerms(tx.agreement.terms);
    setEditing(true);
  };
  const saveEdit = async () => {
    await updateTerms(tx.id, draftTerms);
    setEditing(false);
  };

  // Re-contact the seller about this trade (buyer → seller).
  const itemSummary = tx.items.map((i) => `${i.quantity} × ${i.title}`).join(', ');
  const messageSeller = () => {
    if (!tx.seller.phone) return;
    const text = encodeURIComponent(
      `Hi ${tx.seller.name}, this is about our trade on Kasi Exchange (${itemSummary}).`,
    );
    Linking.openURL(`https://wa.me/${tx.seller.phone}?text=${text}`);
  };
  const callSeller = () => {
    if (tx.seller.phone) Linking.openURL(`tel:+${tx.seller.phone}`);
  };
  const canContactSeller = youAreBuyer && !!tx.seller.phone;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* ── Summary ─────────────────────────────────────────── */}
        <View style={styles.card}>
          <View style={styles.summaryTop}>
            <Text style={styles.amount}>{formatMoney(tx.total, tx.currency)}</Text>
            {bothSigned ? (
              <View style={[styles.statusPill, { backgroundColor: p.green }]}>
                <Text style={styles.statusPillText}>✓ Both signed</Text>
              </View>
            ) : (
              <View style={[styles.statusPill, { backgroundColor: p.primaryLight }]}>
                <Text style={[styles.statusPillText, { color: p.ink }]}>
                  Agreement pending
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.date}>{formatDateTime(tx.createdAt)}</Text>

          <View style={styles.partyGrid}>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Buyer</Text>
              <Text style={styles.partyName}>{tx.buyer.name}</Text>
            </View>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Seller</Text>
              <Text style={styles.partyName}>{tx.seller.name}</Text>
              {tx.seller.phone ? (
                <Text style={styles.partyPhone}>{tx.seller.phone}</Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* ── Contact seller ─────────────────────────────────── */}
        {canContactSeller ? (
          <>
            <Text style={styles.sectionTitle}>Message the seller</Text>
            <View style={styles.contactRow}>
              <Pressable
                style={({ pressed }) => [styles.waBtn, pressed && { opacity: 0.9 }]}
                onPress={messageSeller}>
                <Text style={styles.waBtnText}>💬  Message on WhatsApp</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.callBtn, pressed && { opacity: 0.9 }]}
                onPress={callSeller}>
                <Text style={styles.callBtnText}>📞</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {/* ── Items ──────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>What was traded</Text>
        <View style={styles.card}>
          {tx.items.map((it, i) => (
            <View key={`${it.title}-${i}`} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {it.quantity} × {it.title}
              </Text>
              <Text style={styles.itemPrice}>
                {formatMoney(it.price * it.quantity, tx.currency)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.itemRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(tx.total, tx.currency)}</Text>
          </View>
        </View>

        {/* ── Meet & pay ─────────────────────────────────────── */}
        {tx.deal ? (
          <>
            <Text style={styles.sectionTitle}>Meeting &amp; payment</Text>
            <View style={styles.card}>
              <View style={styles.dealRow}>
                <Text style={styles.dealLabel}>Where</Text>
                <Text style={styles.dealValue}>{tx.deal.meetPlace}</Text>
              </View>
              <View style={styles.dealRow}>
                <Text style={styles.dealLabel}>When</Text>
                <Text style={styles.dealValue}>{tx.deal.meetTime}</Text>
              </View>
              <View style={styles.dealRow}>
                <Text style={styles.dealLabel}>Payment</Text>
                <Text style={styles.dealValue}>{PAYMENT_LABELS[tx.deal.payment]}</Text>
              </View>
              <View style={styles.dealRow}>
                <Text style={styles.dealLabel}>Delivery</Text>
                <Text style={styles.dealValue}>{FULFILMENT_LABELS[tx.deal.fulfilment]}</Text>
              </View>
            </View>
          </>
        ) : null}

        {/* ── Agreement ──────────────────────────────────────── */}
        <View style={styles.agreementHeader}>
          <Text style={styles.sectionTitle}>Trade agreement</Text>
          {nobodySigned && !editing ? (
            <Pressable onPress={startEdit}>
              <Text style={styles.editLink}>Edit</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.card}>
          {editing ? (
            <>
              <TextInput
                style={styles.termsInput}
                value={draftTerms}
                onChangeText={setDraftTerms}
                multiline
                placeholder="Write the terms you both agree to…"
                placeholderTextColor={p.inkSoft}
              />
              <View style={styles.editActions}>
                <Pressable onPress={() => setEditing(false)}>
                  <Text style={styles.cancelLink}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]}
                  onPress={saveEdit}>
                  <Text style={styles.saveBtnText}>Save terms</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.terms}>{tx.agreement.terms}</Text>
          )}
        </View>

        {/* ── Signatures ─────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Signatures</Text>
        <SignatureBox sig={tx.agreement.buyer} styles={styles} p={p} />
        <SignatureBox sig={tx.agreement.seller} styles={styles} p={p} />

        {/* ── Sign my side ───────────────────────────────────── */}
        {canSignMine ? (
          <View style={styles.signCard}>
            <Text style={styles.signPrompt}>
              Sign as the {youAreBuyer ? 'buyer' : 'seller'} by typing your full name:
            </Text>
            <TextInput
              style={styles.signInput}
              value={signName}
              onChangeText={setSignName}
              placeholder="Your full name"
              placeholderTextColor={p.inkSoft}
              autoCapitalize="words"
            />
            <Pressable
              style={({ pressed }) => [
                styles.signBtn,
                (pressed || !signName.trim()) && { opacity: 0.6 },
              ]}
              disabled={!signName.trim()}
              onPress={() => sign(tx.id, signName)}>
              <Text style={styles.signBtnText}>✍️  Sign this agreement</Text>
            </Pressable>
          </View>
        ) : mySide.signed ? (
          <Text style={styles.signedNote}>
            ✓ You signed this on {formatDateTime(mySide.signedAt)}.
          </Text>
        ) : null}

        {/* Honest note about the two-phone linking. */}
        {!bothSigned ? (
          <Text style={styles.syncNote}>
            The other person signs on their own phone. Both signatures link
            together once the app’s shared account system is switched on.
          </Text>
        ) : null}

        <View style={{ height: 32 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SignatureBox({
  sig,
  styles,
  p,
}: {
  sig: Signature;
  styles: ReturnType<typeof makeStyles>;
  p: Palette;
}) {
  return (
    <View style={styles.sigBox}>
      <View style={styles.sigTop}>
        <Text style={styles.sigRole}>
          {sig.role === 'buyer' ? '🛒 Buyer' : '🛍️ Seller'}
        </Text>
        {sig.signed ? (
          <Text style={[styles.sigStatus, { color: p.green }]}>✓ Signed</Text>
        ) : (
          <Text style={[styles.sigStatus, { color: p.inkSoft }]}>Awaiting signature</Text>
        )}
      </View>
      {sig.signed ? (
        <>
          <Text style={styles.sigName}>{sig.signedName}</Text>
          <Text style={styles.sigDate}>
            {sig.signedAt
              ? new Date(sig.signedAt).toLocaleString(undefined, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : ''}
          </Text>
        </>
      ) : (
        <Text style={styles.sigPending}>{sig.name} hasn’t signed yet.</Text>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: { padding: 16, gap: 12 },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 12,
    },
    emptyTitle: { fontSize: 18, fontWeight: '900', color: p.ink },
    card: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    summaryTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    amount: { fontSize: 24, fontWeight: '900', color: p.ink },
    date: { fontSize: 13, color: p.inkSoft, fontWeight: '600' },
    statusPill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
    statusPillText: { color: '#fff', fontSize: 12, fontWeight: '800' },
    partyGrid: { flexDirection: 'row', gap: 12, marginTop: 6 },
    partyBox: {
      flex: 1,
      backgroundColor: p.surfaceMuted,
      borderRadius: 12,
      padding: 12,
    },
    partyLabel: { fontSize: 12, fontWeight: '700', color: p.inkSoft },
    partyName: { fontSize: 15, fontWeight: '900', color: p.ink, marginTop: 2 },
    partyPhone: { fontSize: 12, color: p.inkSoft, marginTop: 2 },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '900',
      color: p.ink,
      marginTop: 8,
    },
    contactRow: { flexDirection: 'row', gap: 10 },
    waBtn: {
      flex: 1,
      backgroundColor: p.green,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
    },
    waBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
    callBtn: {
      width: 52,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: p.border,
      backgroundColor: p.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    callBtnText: { fontSize: 20 },
    itemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    itemName: { fontSize: 14, color: p.ink, fontWeight: '600', flex: 1 },
    itemPrice: { fontSize: 14, color: p.ink, fontWeight: '700' },
    divider: { height: 1, backgroundColor: p.border, marginVertical: 4 },
    totalLabel: { fontSize: 15, fontWeight: '900', color: p.ink },
    totalValue: { fontSize: 15, fontWeight: '900', color: p.primary },
    agreementHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dealRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    dealLabel: { fontSize: 13, color: p.inkSoft, fontWeight: '700' },
    dealValue: {
      fontSize: 14,
      color: p.ink,
      fontWeight: '700',
      flex: 1,
      textAlign: 'right',
    },
    editLink: { fontSize: 14, fontWeight: '800', color: p.primary, marginTop: 8 },
    terms: { fontSize: 14, color: p.ink, lineHeight: 21 },
    termsInput: {
      fontSize: 14,
      color: p.ink,
      lineHeight: 21,
      minHeight: 160,
      textAlignVertical: 'top',
      backgroundColor: p.surfaceMuted,
      borderRadius: 12,
      padding: 12,
    },
    editActions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 16,
    },
    cancelLink: { fontSize: 14, fontWeight: '700', color: p.inkSoft },
    saveBtn: {
      backgroundColor: p.primary,
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 9,
    },
    saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
    sigBox: {
      backgroundColor: p.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: p.border,
      padding: 14,
      gap: 4,
    },
    sigTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sigRole: { fontSize: 14, fontWeight: '800', color: p.ink },
    sigStatus: { fontSize: 13, fontWeight: '800' },
    sigName: { fontSize: 18, fontWeight: '900', color: p.ink, fontStyle: 'italic' },
    sigDate: { fontSize: 12, color: p.inkSoft },
    sigPending: { fontSize: 13, color: p.inkSoft },
    signCard: {
      backgroundColor: p.primaryLight,
      borderRadius: 16,
      padding: 16,
      gap: 10,
      marginTop: 4,
    },
    signPrompt: { fontSize: 14, fontWeight: '700', color: p.ink },
    signInput: {
      backgroundColor: p.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: p.border,
      paddingHorizontal: 14,
      paddingVertical: 11,
      fontSize: 15,
      color: p.ink,
    },
    signBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
    },
    signBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
    signedNote: {
      fontSize: 14,
      fontWeight: '700',
      color: p.green,
      textAlign: 'center',
      marginTop: 4,
    },
    syncNote: {
      fontSize: 12,
      color: p.inkSoft,
      textAlign: 'center',
      lineHeight: 18,
      marginTop: 8,
      paddingHorizontal: 8,
    },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 13,
      paddingHorizontal: 24,
      alignItems: 'center',
    },
    primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  });
