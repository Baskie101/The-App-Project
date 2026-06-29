import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatPrice } from '@/components/listing-card';
import { Brand } from '@/constants/theme';
import { getListing } from '@/data/listings';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listing = getListing(id);

  if (!listing) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Sorry, this listing isn’t available.</Text>
      </View>
    );
  }

  const call = () => Linking.openURL(`tel:+${listing.phone}`);
  const whatsapp = () => {
    const text = encodeURIComponent(
      `Hi ${listing.business}, I saw your "${listing.title}" on Kasi Market. Is it still available?`,
    );
    Linking.openURL(`https://wa.me/${listing.phone}?text=${text}`);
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
          <Text style={styles.price}>{formatPrice(listing.price)}</Text>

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

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Sticky contact bar */}
      <View style={styles.contactBar}>
        <SafeAreaView edges={['bottom']} style={styles.contactInner}>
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
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.surface },
  image: { width: '100%', height: 280, backgroundColor: Brand.surfaceMuted },
  body: { padding: 16 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Brand.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '900', color: Brand.ink },
  price: { fontSize: 24, fontWeight: '900', color: Brand.primary, marginTop: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  rating: { fontSize: 14, fontWeight: '800', color: Brand.star },
  dot: { color: Brand.inkSoft },
  meta: { fontSize: 14, color: Brand.inkSoft, fontWeight: '600' },
  bizCard: {
    backgroundColor: Brand.surfaceMuted,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  bizName: { fontSize: 16, fontWeight: '800', color: Brand.ink },
  bizLoc: { fontSize: 13, color: Brand.inkSoft, marginTop: 2 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Brand.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 6,
  },
  description: { fontSize: 15, lineHeight: 22, color: Brand.ink },
  contactBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: Brand.border,
  },
  contactInner: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  callBtn: {
    flex: 1,
    backgroundColor: Brand.ink,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  callText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  waBtn: {
    flex: 1,
    backgroundColor: Brand.green,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  waText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  btnPressed: { opacity: 0.85 },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Brand.surface,
  },
  missingText: { fontSize: 16, color: Brand.inkSoft, textAlign: 'center' },
});
