import { Stack, router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatMoney, type CurrencyCode } from '@/constants/currencies';
import { Brand } from '@/constants/theme';
import type { FeeBreakdown } from '@/constants/fees';
import { useCart } from '@/context/cart';

type Phase = 'review' | 'paying' | 'done';
type Receipt = { fees: FeeBreakdown; currency: CurrencyCode };

export default function CheckoutScreen() {
  const cart = useCart();
  const money = (n: number) => formatMoney(n, cart.currency);
  const [phase, setPhase] = useState<Phase>('review');
  // Snapshot the money split at the moment of payment, before we clear the cart.
  const [receipt, setReceipt] = useState<Receipt | null>(null);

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

  // --- Success screen -------------------------------------------------------
  if (phase === 'done' && receipt) {
    return (
      <View style={styles.successScreen}>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.successInner}>
          <View style={styles.tick}>
            <Text style={styles.tickMark}>✓</Text>
          </View>
          <Text style={styles.successTitle}>Order placed!</Text>
          <Text style={styles.successSub}>
            The seller has been notified and will prepare your order.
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
              label="💚 Kasi Market earned"
              value={formatMoney(receipt.fees.yourNet, receipt.currency)}
              highlight
            />
          </View>

          <Text style={styles.demoNote}>
            This is a demo — no real money moved. Going live means connecting
            Stripe, and this same split happens for real.
          </Text>

          <Pressable
            style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.85 }]}
            onPress={() => router.replace('/')}>
            <Text style={styles.doneText}>Back to market</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  // --- Review / pay screen --------------------------------------------------
  const { fees } = cart;
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Almost done</Text>
        <Text style={styles.sub}>Review your order and pay securely in the app.</Text>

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
          <Row label="Service fee" value={money(fees.serviceFee)} />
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
  return (
    <View style={styles.row}>
      <Text style={[styles.receiptLabel, highlight && styles.receiptStrong]}>{label}</Text>
      <Text style={[styles.receiptValue, highlight && styles.receiptStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.surfaceMuted },
  body: { padding: 16 },
  heading: { fontSize: 22, fontWeight: '900', color: Brand.ink },
  sub: { fontSize: 14, color: Brand.inkSoft, marginTop: 4, marginBottom: 8 },
  card: {
    backgroundColor: Brand.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    marginTop: 14,
  },
  cardTitle: { fontSize: 13, fontWeight: '800', color: Brand.inkSoft, marginBottom: 10 },
  payMethod: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  payIcon: { fontSize: 26 },
  payName: { fontSize: 15, fontWeight: '800', color: Brand.ink },
  payHint: { fontSize: 12, color: Brand.inkSoft, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  rowLabel: { fontSize: 14, color: Brand.inkSoft, fontWeight: '600' },
  rowValue: { fontSize: 14, color: Brand.ink, fontWeight: '700' },
  rowStrong: { fontSize: 17, fontWeight: '900', color: Brand.ink },
  divider: { height: 1, backgroundColor: Brand.border, marginVertical: 6 },

  payBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Brand.surface,
    borderTopWidth: 1,
    borderTopColor: Brand.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  payBtn: {
    backgroundColor: Brand.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Brand.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  payText: { color: '#fff', fontWeight: '900', fontSize: 17 },
  secureNote: { textAlign: 'center', fontSize: 12, color: Brand.inkSoft, marginTop: 8, fontWeight: '600' },

  // success
  successScreen: { flex: 1, backgroundColor: Brand.surface },
  successInner: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  tick: {
    width: 84,
    height: 84,
    borderRadius: 999,
    backgroundColor: Brand.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  tickMark: { color: '#fff', fontSize: 46, fontWeight: '900', marginTop: -4 },
  successTitle: { fontSize: 26, fontWeight: '900', color: Brand.ink },
  successSub: { fontSize: 15, color: Brand.inkSoft, textAlign: 'center', marginTop: 6 },
  receiptCard: {
    alignSelf: 'stretch',
    backgroundColor: Brand.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  receiptLabel: { fontSize: 14, color: Brand.inkSoft, fontWeight: '600' },
  receiptValue: { fontSize: 14, color: Brand.ink, fontWeight: '700' },
  receiptStrong: { fontSize: 17, fontWeight: '900', color: Brand.green },
  receiptDivider: { height: 1, backgroundColor: Brand.border, marginVertical: 8 },
  demoNote: {
    fontSize: 12,
    color: Brand.inkSoft,
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  doneBtn: {
    marginTop: 24,
    alignSelf: 'stretch',
    backgroundColor: Brand.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
