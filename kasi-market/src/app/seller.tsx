/**
 * 🏪 Seller dashboard — your shop, at a glance.
 *
 * This is the screen you land on in *seller mode*. It shows the real things a
 * seller cares about: how many products they have up, what their whole catalog
 * is worth, their average rating, and the actual listings they've posted — each
 * one tappable to view. A big button jumps straight to posting a new product.
 *
 * The header carries the same Buyer/Seller toggle, so flipping back to shopping
 * is always one tap away.
 *
 * NOTE — whose listings are these? The app is still a single-phone prototype,
 * so "your listings" means every product posted from this device (the ones
 * flagged `userPosted`). Once we switch on the real backend + accounts, we'll
 * tie each listing to the seller who posted it and filter by that instead. No
 * screen here will need to change — only where the list comes from.
 */

import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandWordmark } from '@/components/brand-wordmark';
import { ListingCard } from '@/components/listing-card';
import { RoleToggle } from '@/components/role-toggle';
import { convertMoney, formatMoney } from '@/constants/currencies';
import { useAuth } from '@/context/auth';
import { useCurrency } from '@/context/currency';
import { useListings } from '@/context/listings';
import { usePalette, type Palette } from '@/context/theme';

export default function SellerScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { user } = useAuth();
  const { listings, loading, refresh } = useListings();
  const { code: displayCode } = useCurrency();

  // The products this device has posted — a seller's own shop.
  const mine = useMemo(
    () => listings.filter((l) => l.userPosted),
    [listings],
  );

  // Add every listing's price up in ONE currency so the total makes sense even
  // when a seller prices different products in different money.
  const catalogValue = useMemo(
    () =>
      mine.reduce(
        (sum, l) => sum + convertMoney(l.price, l.currency, displayCode),
        0,
      ),
    [mine, displayCode],
  );

  const avgRating = useMemo(() => {
    if (mine.length === 0) return null;
    const total = mine.reduce((sum, l) => sum + l.rating, 0);
    return total / mine.length;
  }, [mine]);

  const firstName = user ? user.name.split(' ')[0] : null;

  return (
    <View style={styles.screen}>
      {/* Purple hero header — stays branded in both light & dark looks. */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.modeRow}>
            <Text style={styles.modeHint}>You’re viewing as</Text>
            <RoleToggle />
          </View>

          <View style={styles.headerRow}>
            <BrandWordmark size={16} colorA="#FFFFFF" colorB="#E9D5FF" gap={8} />
          </View>

          <Text style={styles.tagline}>
            {firstName ? `Welcome back, ${firstName}` : 'Your shop'} — sell to the
            world.
          </Text>
        </SafeAreaView>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={p.primary}
            colors={[p.primary]}
          />
        }>
        {/* At-a-glance stats, all from real listing data. */}
        <View style={styles.statsRow}>
          <StatTile
            styles={styles}
            label="Active listings"
            value={String(mine.length)}
          />
          <StatTile
            styles={styles}
            label={`Catalog value (${displayCode})`}
            value={
              mine.length === 0
                ? '—'
                : formatMoney(Math.round(catalogValue), displayCode)
            }
          />
          <StatTile
            styles={styles}
            label="Avg rating"
            value={avgRating === null ? '—' : `★ ${avgRating.toFixed(1)}`}
          />
        </View>

        {/* Primary action — jump straight to posting a product. */}
        <Pressable
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
          onPress={() => router.push('/sell')}>
          <Text style={styles.ctaText}>+ Post a new listing</Text>
        </Pressable>

        {/* Your products. */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your listings</Text>
          {mine.length > 0 ? (
            <Text style={styles.sectionCount}>{mine.length}</Text>
          ) : null}
        </View>

        {mine.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏪</Text>
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.emptyBody}>
              Post your first product and it’ll show up right here. It’s free to
              list.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.emptyBtn,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => router.push('/sell')}>
              <Text style={styles.emptyBtnText}>Post your first listing</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {mine.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function StatTile({
  styles,
  label,
  value,
}: {
  styles: ReturnType<typeof makeStyles>;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statTile}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: p.surfaceMuted,
    },
    header: {
      backgroundColor: p.primaryDark,
      paddingHorizontal: 16,
      paddingBottom: 16,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      shadowColor: p.glow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.45,
      shadowRadius: 16,
      elevation: 12,
    },
    modeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 4,
      marginBottom: 6,
    },
    modeHint: {
      fontSize: 11,
      fontWeight: '700',
      color: '#E9D5FF',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    tagline: {
      fontSize: 12,
      color: '#E9D5FF',
      fontWeight: '600',
      marginTop: 8,
    },
    body: {
      padding: 16,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    statTile: {
      flex: 1,
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      paddingVertical: 16,
      paddingHorizontal: 10,
      alignItems: 'center',
      gap: 6,
    },
    statValue: {
      fontSize: 20,
      fontWeight: '900',
      color: p.primary,
    },
    statLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: p.inkSoft,
      textAlign: 'center',
    },
    cta: {
      marginTop: 16,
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
    ctaText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 16,
    },
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 26,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '900',
      color: p.ink,
    },
    sectionCount: {
      fontSize: 12,
      fontWeight: '800',
      color: p.primary,
      backgroundColor: p.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
      overflow: 'hidden',
    },
    list: {
      gap: 14,
    },
    empty: {
      backgroundColor: p.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: p.border,
      padding: 24,
      alignItems: 'center',
    },
    emptyIcon: {
      fontSize: 40,
      marginBottom: 12,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: p.ink,
      marginBottom: 8,
    },
    emptyBody: {
      fontSize: 14,
      lineHeight: 21,
      color: p.inkSoft,
      textAlign: 'center',
      marginBottom: 18,
    },
    emptyBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 20,
    },
    emptyBtnText: {
      color: '#fff',
      fontWeight: '800',
      fontSize: 14,
    },
  });
