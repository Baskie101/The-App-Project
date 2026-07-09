import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatMoney } from '@/constants/currencies';
import { useCart } from '@/context/cart';
import { useCurrency } from '@/context/currency';
import { useListings } from '@/context/listings';
import { usePalette, type Palette } from '@/context/theme';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getById, loading } = useListings();
  const listing = getById(id);
  const cart = useCart();
  const { code: displayCode, display } = useCurrency();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  if (!listing) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>
          {loading ? 'Loading…' : 'Sorry, this listing isn’t available.'}
        </Text>
      </View>
    );
  }

  const makeDeal = () =>
    router.push({ pathname: '/deal/[id]', params: { id: listing.id } });

  const call = () => Linking.openURL(`tel:+${listing.phone}`);
  const whatsapp = () => {
    const text = encodeURIComponent(
      `Hi ${listing.business}, I saw your "${listing.title}" on Kasi Exchange. Is it still available?`,
    );
    Linking.openURL(`https://wa.me/${listing.phone}?text=${text}`);
  };

  const mixedCurrencyAlert = () =>
    Alert.alert(
      'One currency per order',
      `Your cart is in ${cart.currency}, but this item is priced in ${listing.currency}. Finish or empty your current cart first.`,
    );

  const addToCart = () => {
    const result = cart.add(listing);
    if (!result.ok) {
      mixedCurrencyAlert();
      return;
    }
    Alert.alert('Added to cart 🛒', `"${listing.title}" is in your cart.`, [
      { text: 'Keep shopping', style: 'cancel' },
      { text: 'Go to cart', onPress: () => router.push('/cart') },
    ]);
  };

  const buyNow = () => {
    const result = cart.add(listing);
    if (!result.ok) {
      mixedCurrencyAlert();
      return;
    }
    router.push('/cart');
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: listing.business }} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image
          source={{ uri: listing.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />

        <View style={styles.body}>
          {listing.featured ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>★ Featured</Text>
            </View>
          ) : null}

          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.price}>{display(listing.price, listing.currency)}</Text>
          {displayCode !== listing.currency ? (
            <Text style={styles.priceNote}>
              Seller charges {formatMoney(listing.price, listing.currency)} ·
              converted for you
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            <Text style={styles.rating}>★ {listing.rating.toFixed(1)}</Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.meta}>{listing.category}</Text>
          </View>

          <View style={styles.bizCard}>
            <Text style={styles.bizName}>{listing.business}</Text>
            <Text style={styles.bizLoc}>📍 {listing.location}</Text>
          </View>

          <Text style={styles.sectionLabel}>About</Text>
          <Text style={styles.description}>{listing.description}</Text>

          {listing.agreementTerms?.trim() ? (
            <>
              <Text style={styles.sectionLabel}>Seller’s trade terms</Text>
              <View style={styles.termsCard}>
                <Text style={styles.termsText}>{listing.agreementTerms.trim()}</Text>
                <Text style={styles.termsHint}>
                  You’ll both agree to these when you sign the trade agreement.
                </Text>
              </View>
            </>
          ) : null}

          <View style={{ height: 200 }} />
        </View>
      </ScrollView>

      {/* Sticky buy bar */}
      <View style={styles.contactBar}>
        <SafeAreaView edges={['bottom']}>
          {/* Buy in-app — this is how Kasi Exchange earns a service fee */}
          <View style={styles.buyRow}>
            <Pressable
              style={({ pressed }) => [styles.cartBtn, pressed && styles.btnPressed]}
              onPress={addToCart}>
              <Text style={styles.cartText}>🛒 Add to cart</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.buyBtn, pressed && styles.btnPressed]}
              onPress={buyNow}>
              <Text style={styles.buyText}>Buy now · {formatMoney(listing.price, listing.currency)}</Text>
            </Pressable>
          </View>

          {/* Or talk to the seller first */}
          <View style={styles.contactInner}>
            <Pressable
              style={({ pressed }) => [styles.callBtn, pressed && styles.btnPressed]}
              onPress={call}>
              <Text style={styles.callText}>📞 Call</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.waBtn, pressed && styles.btnPressed]}
              onPress={whatsapp}>
              <Text style={styles.waText}>💬 WhatsApp</Text>
            </Pressable>
          </View>

          {/* Talked it over? Set up the deal and sign an agreement. */}
          <View style={styles.dealInner}>
            <Pressable
              style={({ pressed }) => [styles.dealBtn, pressed && styles.btnPressed]}
              onPress={makeDeal}>
              <Text style={styles.dealText}>🤝 Make a deal &amp; sign agreement</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: p.surface },
  image: { width: '100%', height: 280, backgroundColor: p.surfaceMuted },
  body: { padding: 16 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: p.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '900', color: p.ink },
  price: { fontSize: 24, fontWeight: '900', color: p.primary, marginTop: 4 },
  priceNote: { fontSize: 12, color: p.inkSoft, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  rating: { fontSize: 14, fontWeight: '800', color: p.star },
  dot: { color: p.inkSoft },
  meta: { fontSize: 14, color: p.inkSoft, fontWeight: '600' },
  bizCard: {
    backgroundColor: p.surfaceMuted,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  bizName: { fontSize: 16, fontWeight: '800', color: p.ink },
  bizLoc: { fontSize: 13, color: p.inkSoft, marginTop: 2 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: p.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 6,
  },
  description: { fontSize: 15, lineHeight: 22, color: p.ink },
  termsCard: {
    backgroundColor: p.surfaceMuted,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: p.border,
    padding: 14,
    gap: 8,
  },
  termsText: { fontSize: 14, lineHeight: 21, color: p.ink },
  termsHint: { fontSize: 12, color: p.inkSoft, fontStyle: 'italic' },
  contactBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: p.surface,
    borderTopWidth: 1,
    borderTopColor: p.border,
  },
  buyRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  cartBtn: {
    flex: 1,
    backgroundColor: p.primaryLight,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: p.primary,
  },
  cartText: { color: '#D8B4FE', fontWeight: '800', fontSize: 15 },
  buyBtn: {
    flex: 1.4,
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: p.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  buyText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  contactInner: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  callBtn: {
    flex: 1,
    backgroundColor: p.surfaceMuted,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: p.border,
  },
  callText: { color: p.ink, fontWeight: '800', fontSize: 14 },
  waBtn: {
    flex: 1,
    backgroundColor: p.green,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  waText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  dealInner: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  dealBtn: {
    backgroundColor: p.surfaceMuted,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: p.primary,
  },
  dealText: { color: p.primary, fontWeight: '900', fontSize: 15 },
  btnPressed: { opacity: 0.85 },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: p.surface,
  },
  missingText: { fontSize: 16, color: p.inkSoft, textAlign: 'center' },
});
