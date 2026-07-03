import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatMoney } from '@/constants/currencies';
import { useCart } from '@/context/cart';
import { usePalette, type Palette } from '@/context/theme';

export default function CartScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const cart = useCart();
  // Everything in one cart shares a currency, so format with the cart's currency.
  const money = (n: number) => formatMoney(n, cart.currency);

  if (cart.items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>
          Find something you love and tap “Add to cart”.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.browseBtn, pressed && { opacity: 0.85 }]}
          onPress={() => router.replace('/')}>
          <Text style={styles.browseText}>Browse the market</Text>
        </Pressable>
      </View>
    );
  }

  const { fees } = cart;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Items */}
        {cart.items.map(({ listing, quantity }) => (
          <View key={listing.id} style={styles.item}>
            <Image source={{ uri: listing.image }} style={styles.thumb} contentFit="cover" />
            <View style={styles.itemBody}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {listing.title}
              </Text>
              <Text style={styles.itemBiz} numberOfLines={1}>
                {listing.business}
              </Text>
              <Text style={styles.itemPrice}>{money(listing.price)}</Text>
            </View>

            <View style={styles.qtyCol}>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => cart.setQuantity(listing.id, quantity - 1)}>
                  <Text style={styles.stepText}>−</Text>
                </Pressable>
                <Text style={styles.qty}>{quantity}</Text>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => cart.setQuantity(listing.id, quantity + 1)}>
                  <Text style={styles.stepText}>＋</Text>
                </Pressable>
              </View>
              <Pressable onPress={() => cart.remove(listing.id)}>
                <Text style={styles.remove}>Remove</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {/* Money breakdown */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Order summary</Text>

          <Row label="Items subtotal" value={money(fees.subtotal)} />
          <Row
            label="Service fee"
            value={money(fees.buyerFee)}
            hint="A small fee so the app keeps running"
          />
          <View style={styles.divider} />
          <Row label="You pay" value={money(fees.buyerTotal)} bold />
        </View>

        {/* The owner's view — what YOU earn from this order */}
        <View style={styles.earnCard}>
          <Text style={styles.earnTitle}>💚 What you earn from this order</Text>
          <Row label="Buyer fee" value={money(fees.buyerFee)} light />
          <Row label="Seller commission" value={money(fees.sellerCommission)} light />
          <Row label="Total fee collected" value={money(fees.serviceFee)} light />
          <Row
            label="– Payment processing (est.)"
            value={`-${money(fees.processingFee)}`}
            light
          />
          <View style={styles.divider} />
          <Row label="Your profit" value={money(fees.yourNet)} bold light />
          <Text style={styles.earnNote}>
            Seller gets {money(fees.sellerPayout)} · paid out automatically.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Sticky checkout bar */}
      <View style={styles.checkoutBar}>
        <SafeAreaView edges={['bottom']} style={styles.checkoutInner}>
          <View>
            <Text style={styles.checkoutLabel}>Total</Text>
            <Text style={styles.checkoutTotal}>{money(fees.buyerTotal)}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.checkoutBtn, pressed && { opacity: 0.85 }]}
            onPress={() => router.push('/checkout')}>
            <Text style={styles.checkoutText}>Checkout →</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    </View>
  );
}

function Row({
  label,
  value,
  hint,
  bold,
  light,
}: {
  label: string;
  value: string;
  hint?: string;
  bold?: boolean;
  light?: boolean;
}) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, bold && styles.rowStrong, light && styles.rowLight]}>
          {label}
        </Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <Text style={[styles.rowValue, bold && styles.rowStrong, light && styles.rowLight]}>
        {value}
      </Text>
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: p.surfaceMuted },
  body: { padding: 16 },
  item: {
    flexDirection: 'row',
    backgroundColor: p.surface,
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: p.border,
    gap: 12,
  },
  thumb: { width: 72, height: 72, borderRadius: 12, backgroundColor: p.surfaceMuted },
  itemBody: { flex: 1, justifyContent: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '800', color: p.ink },
  itemBiz: { fontSize: 12, color: p.inkSoft, marginTop: 2 },
  itemPrice: { fontSize: 15, fontWeight: '900', color: p.primary, marginTop: 4 },
  qtyCol: { alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: p.surfaceMuted,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: p.border,
  },
  stepBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 16, fontWeight: '900', color: p.ink },
  qty: { minWidth: 22, textAlign: 'center', fontSize: 14, fontWeight: '800', color: p.ink },
  remove: { fontSize: 12, color: '#F87171', fontWeight: '700' },

  summary: {
    backgroundColor: p.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: p.border,
  },
  summaryTitle: { fontSize: 16, fontWeight: '900', color: p.ink, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rowLabel: { fontSize: 14, color: p.inkSoft, fontWeight: '600' },
  rowHint: { fontSize: 11, color: p.inkSoft, marginTop: 1 },
  rowValue: { fontSize: 14, color: p.ink, fontWeight: '700' },
  rowStrong: { fontSize: 16, fontWeight: '900', color: p.ink },
  rowLight: { color: '#fff' },
  divider: { height: 1, backgroundColor: p.border, marginVertical: 6 },

  earnCard: {
    backgroundColor: p.green,
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  earnTitle: { fontSize: 15, fontWeight: '900', color: '#fff', marginBottom: 8 },
  earnNote: { fontSize: 12, color: '#E6FFF4', marginTop: 8, fontWeight: '600' },

  checkoutBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: p.surface,
    borderTopWidth: 1,
    borderTopColor: p.border,
  },
  checkoutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  checkoutLabel: { fontSize: 12, color: p.inkSoft, fontWeight: '700' },
  checkoutTotal: { fontSize: 20, fontWeight: '900', color: p.ink },
  checkoutBtn: {
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
    shadowColor: p.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  checkoutText: { color: '#fff', fontWeight: '900', fontSize: 16 },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: p.surfaceMuted,
  },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: p.ink },
  emptyText: { fontSize: 14, color: p.inkSoft, textAlign: 'center', marginTop: 6 },
  browseBtn: {
    marginTop: 20,
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  browseText: { color: '#fff', fontWeight: '900', fontSize: 15 },
});
