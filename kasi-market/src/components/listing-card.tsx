import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import type { Listing } from '@/data/listings';

/** Show a price the kasi way: R45, R3 500, etc. */
export function formatPrice(n: number) {
  return 'R' + n.toLocaleString('en-ZA');
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() =>
        router.push({ pathname: '/listing/[id]', params: { id: listing.id } })
      }>
      <View>
        <Image
          source={{ uri: listing.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        {listing.featured ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>★ Featured</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {listing.title}
        </Text>
        <Text style={styles.price}>{formatPrice(listing.price)}</Text>
        <Text style={styles.business} numberOfLines={1}>
          {listing.business}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            📍 {listing.location}
          </Text>
          <Text style={styles.rating}>★ {listing.rating.toFixed(1)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: Brand.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Brand.border,
  },
  pressed: {
    opacity: 0.85,
  },
  image: {
    width: '100%',
    height: 130,
    backgroundColor: Brand.surfaceMuted,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Brand.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  body: {
    padding: 10,
    gap: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.ink,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.primary,
  },
  business: {
    fontSize: 12,
    color: Brand.inkSoft,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  meta: {
    fontSize: 11,
    color: Brand.inkSoft,
    flexShrink: 1,
  },
  rating: {
    fontSize: 11,
    fontWeight: '700',
    color: Brand.star,
  },
});
