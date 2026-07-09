import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatMoney, type CurrencyCode } from '@/constants/currencies';
import { usePalette, type Palette } from '@/context/theme';
import type { FeeBreakdown } from '@/constants/fees';
import { useAuth } from '@/context/auth';
import { useCart } from '@/context/cart';
import { useTransactions } from '@/context/transactions';
import { buildDefaultTerms } from '@/data/transactions';

// The agreement is signed FIRST; paying is the very last step.
type Phase = 'agreement' | 'pay' | 'paying' | 'done';
type Receipt = { fees: FeeBreakdown; currency: CurrencyCode };

export default function CheckoutScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const cart = useCart();
  const { user } = useAuth();
  const { record } = useTransactions();
  const money = (n: number) => formatMoney(n, cart.currency);

  const [phase, setPhase] = useState<Phase>('agreement');
  const [signName, setSignName] = useState(user?.name ?? '');
  const [busy, setBusy] = useState(false);
  // Snapshot the money split at the moment of payment, before we clear the cart.
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  // The trade we logged (buyer already signed), so we can link to it.
  const [tradeId, setTradeId] = useState<string | null>(null);

  const firstSeller = cart.items[0]?.listing;
  const items = cart.items.map((i) => ({
    title: i.listing.title,
    quantity: i.quantity,
    price: i.listing.price,
  }));

  // The wording the buyer is about to sign (built from the cart).
  const terms = useMemo(
    () =>
      buildDefaultTerms(
        items,
        cart.fees.buyerTotal,
        cart.currency,
        user?.name ?? 'Buyer',
        firstSeller?.business ?? 'Seller',
        undefined,
        firstSeller?.agreementTerms,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart.items, cart.fees.buyerTotal, cart.currency, user?.name],
  );

  // Step 1 → sign the agreement, then move on to payment.
  const agreeAndContinue = async () => {
    if (!signName.trim()) return;
    setBusy(true);
    // Record the trade with the buyer's signature already on it.
    const id = await record({
      currency: cart.currency,
      items,
      total: cart.fees.buyerTotal,
      seller: {
        name: firstSeller?.business ?? 'Seller',
        phone: firstSeller?.phone,
      },
      sellerTerms: firstSeller?.agreementTerms,
      buyerSignature: signName,
    });
    setBusy(false);
    if (!id) return; // needs to be logged in — guarded below
    setTradeId(id);
    setPhase('pay');
  };

  // Step 2 (last) → pay.
  const pay = () => {
    const snapshot: Receipt = { fees: cart.fees, currency: cart.currency };
    setPhase('paying');
    // 👉 SIMULATED payment. When you go live, this is where a real Stripe
    //    payment runs. Stripe automatically splits the money: the seller gets
    //    `sellerPayout`, and your `serviceFee` lands in your account.
    setTimeout(() => {
      setReceipt(snapshot);
      cart.clear();
      setPhase('done');
    }, 1600);
  };

  // ── Not logged in — can't sign an agreement without an account. ────────────
  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerEmoji}>🔒</Text>
        <Text style={styles.centerTitle}>Log in to check out</Text>
        <Text style={styles.centerText}>
          You sign the trade agreement with your name before paying, so you’ll
          need to be logged in first.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.push('/account')}>
          <Text style={styles.primaryBtnText}>Go to login</Text>
        </Pressable>
      </View>
    );
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (phase === 'done' && receipt) {
    return (
      <View style={styles.successScreen}>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.successInner}>
          <View style={styles.tick}>
            <Text style={styles.tickMark}>✓</Text>
          </View>
          <Text style={styles.successTitle}>Paid & agreed!</Text>
          <Text style={styles.successSub}>
            You signed the agreement and paid. The seller has been notified.
          </Text>

          <View style={styles.receiptCard}>
            <ReceiptRow
              label="Buyer paid"
              value={formatMoney(receipt.fees.buyerTotal, receipt.currency)}
            />
            <ReceiptRow
              label="Seller receives"
              value={formatMoney(receipt.fees.sellerPayout, receipt.currency)}
            />
            <ReceiptRow
              label="Payment processing"
              value={`-${formatMoney(receipt.fees.processingFee, receipt.currency)}`}
            />
            <View style={styles.receiptDivider} />
            <ReceiptRow
              label="💚 Kasi Exchange earned"
              value={formatMoney(receipt.fees.yourNet, receipt.currency)}
              highlight
            />
          </View>

          <Text style={styles.demoNote}>
            This is a demo — no real money moved. Going live means connecting
            Stripe, and this same split happens for real.
          </Text>

          {tradeId ? (
            <Pressable
              style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.85 }]}
              onPress={() => router.replace(`/transaction/${tradeId}`)}>
              <Text style={styles.doneText}>View trade record</Text>
            </Pressable>
          ) : null}

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.replace('/')}>
            <Text style={styles.secondaryText}>Back to market</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  const { fees } = cart;

  // ── Step 1: Agreement (must be signed before paying) ───────────────────────
  if (phase === 'agreement') {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.step}>Step 1 of 2 · Agreement</Text>
          <Text style={styles.heading}>Sign before you pay</Text>
          <Text style={styles.sub}>
            Read and sign the trade agreement first. Payment is the last step.
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>The agreement</Text>
            <Text style={styles.terms}>{terms}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign as the buyer</Text>
            <Text style={styles.payHint}>Type your full name to sign.</Text>
            <TextInput
              style={styles.input}
              value={signName}
              onChangeText={setSignName}
              placeholder="Your full name"
              placeholderTextColor={p.inkSoft}
              autoCapitalize="words"
            />
          </View>

          <View style={{ height: 90 }} />
        </ScrollView>

        <View style={styles.payBar}>
          <SafeAreaView edges={['bottom']}>
            <Pressable
              disabled={busy || !signName.trim()}
              style={({ pressed }) => [
                styles.payBtn,
                (pressed || busy || !signName.trim()) && { opacity: 0.6 },
              ]}
              onPress={agreeAndContinue}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payText}>✍️  Sign & continue to payment</Text>
              )}
            </Pressable>
            <Text style={styles.secureNote}>
              No payment happens until you’ve signed
            </Text>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ── Step 2 (last): Payment ─────────────────────────────────────────────────
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 2 of 2 · Payment</Text>
        <Text style={styles.heading}>Almost done</Text>
        <Text style={styles.sub}>Review your order and pay securely in the app.</Text>

        <View style={[styles.card, styles.signedBanner]}>
          <Text style={styles.signedText}>✓ Agreement signed as {signName.trim()}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Paying with</Text>
          <View style={styles.payMethod}>
            <Text style={styles.payIcon}>💳</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.payName}>Card / EFT (demo)</Text>
              <Text style={styles.payHint}>
                Real card &amp; instant-EFT payments connect at launch
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Row label="Items subtotal" value={money(fees.subtotal)} />
          <Row label="Service fee" value={money(fees.buyerFee)} />
          <View style={styles.divider} />
          <Row label="Total to pay" value={money(fees.buyerTotal)} bold />
        </View>
      </ScrollView>

      <View style={styles.payBar}>
        <SafeAreaView edges={['bottom']}>
          <Pressable
            disabled={phase === 'paying'}
            style={({ pressed }) => [
              styles.payBtn,
              (pressed || phase === 'paying') && { opacity: 0.85 },
            ]}
            onPress={pay}>
            {phase === 'paying' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.payText}>Pay {money(fees.buyerTotal)}</Text>
            )}
          </Pressable>
          <Text style={styles.secureNote}>🔒 Your payment is protected</Text>
        </SafeAreaView>
      </View>
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && styles.rowStrong]}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.rowStrong]}>{value}</Text>
    </View>
  );
}

function ReceiptRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.row}>
      <Text style={[styles.receiptLabel, highlight && styles.receiptStrong]}>{label}</Text>
      <Text style={[styles.receiptValue, highlight && styles.receiptStrong]}>{value}</Text>
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: p.surfaceMuted },
  body: { padding: 16 },
  step: {
    fontSize: 12,
    fontWeight: '800',
    color: p.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heading: { fontSize: 22, fontWeight: '900', color: p.ink },
  sub: { fontSize: 14, color: p.inkSoft, marginTop: 4, marginBottom: 8 },
  card: {
    backgroundColor: p.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: p.border,
    marginTop: 14,
  },
  cardTitle: { fontSize: 13, fontWeight: '800', color: p.inkSoft, marginBottom: 10 },
  terms: { fontSize: 14, color: p.ink, lineHeight: 21 },
  input: {
    backgroundColor: p.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: p.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: p.ink,
    marginTop: 4,
  },
  signedBanner: {
    backgroundColor: p.primaryLight,
    borderColor: p.primary,
  },
  signedText: { fontSize: 14, fontWeight: '800', color: p.ink },
  payMethod: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  payIcon: { fontSize: 26 },
  payName: { fontSize: 15, fontWeight: '800', color: p.ink },
  payHint: { fontSize: 12, color: p.inkSoft, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  rowLabel: { fontSize: 14, color: p.inkSoft, fontWeight: '600' },
  rowValue: { fontSize: 14, color: p.ink, fontWeight: '700' },
  rowStrong: { fontSize: 17, fontWeight: '900', color: p.ink },
  divider: { height: 1, backgroundColor: p.border, marginVertical: 6 },

  payBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: p.surface,
    borderTopWidth: 1,
    borderTopColor: p.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  payBtn: {
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: p.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  payText: { color: '#fff', fontWeight: '900', fontSize: 17 },
  secureNote: { textAlign: 'center', fontSize: 12, color: p.inkSoft, marginTop: 8, fontWeight: '600' },

  // success
  successScreen: { flex: 1, backgroundColor: p.surface },
  successInner: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  tick: {
    width: 84,
    height: 84,
    borderRadius: 999,
    backgroundColor: p.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  tickMark: { color: '#fff', fontSize: 46, fontWeight: '900', marginTop: -4 },
  successTitle: { fontSize: 26, fontWeight: '900', color: p.ink },
  successSub: { fontSize: 15, color: p.inkSoft, textAlign: 'center', marginTop: 6 },
  receiptCard: {
    alignSelf: 'stretch',
    backgroundColor: p.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: p.border,
  },
  receiptLabel: { fontSize: 14, color: p.inkSoft, fontWeight: '600' },
  receiptValue: { fontSize: 14, color: p.ink, fontWeight: '700' },
  receiptStrong: { fontSize: 17, fontWeight: '900', color: p.green },
  receiptDivider: { height: 1, backgroundColor: p.border, marginVertical: 8 },
  demoNote: {
    fontSize: 12,
    color: p.inkSoft,
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  doneBtn: {
    marginTop: 24,
    alignSelf: 'stretch',
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  secondaryBtn: {
    marginTop: 12,
    alignSelf: 'stretch',
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: { color: p.inkSoft, fontWeight: '800', fontSize: 15 },

  // login gate
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
    backgroundColor: p.surfaceMuted,
  },
  centerEmoji: { fontSize: 44 },
  centerTitle: { fontSize: 18, fontWeight: '900', color: p.ink, textAlign: 'center' },
  centerText: { fontSize: 14, color: p.inkSoft, textAlign: 'center', lineHeight: 20 },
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
