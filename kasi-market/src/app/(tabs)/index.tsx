import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { BrandWordmark } from '@/components/brand-wordmark';
import { CurrencySwitcher } from '@/components/currency-switcher';
import { FeaturedCarousel } from '@/components/featured-carousel';
import { ListingCard } from '@/components/listing-card';
import { RoleToggle } from '@/components/role-toggle';
import { usePalette, type Palette } from '@/context/theme';
import { useAuth } from '@/context/auth';
import { useListings } from '@/context/listings';
import { CATEGORIES } from '@/data/listings';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const { listings, loading, refresh } = useListings();

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((l) => {
      const matchesCategory = category === 'All' || l.category === category;
      const matchesQuery =
        q === '' ||
        l.title.toLowerCase().includes(q) ||
        l.business.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.country.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [listings, query, category]);

  const featured = useMemo(() => listings.filter((l) => l.featured), [listings]);

  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <View style={styles.screen}>
      {/* Branded header */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          {/* Mode strip — flip between buyer and seller. */}
          <View style={styles.modeRow}>
            <RoleToggle />
          </View>

          <View style={styles.headerRow}>
            <View style={styles.brandLockup}>
              <BrandMark size={40} />
              <BrandWordmark size={16} colorA="#FFFFFF" colorB="#E9D5FF" gap={8} />
            </View>
            <CurrencySwitcher />
            <Pressable
              style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.85 }]}
              onPress={() => router.push('/account')}>
              <Text style={styles.cartIcon}>👤</Text>
              {user ? <View style={styles.onlineDot} /> : null}
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.sellBtn, pressed && { opacity: 0.85 }]}
              onPress={() => router.push('/sell')}>
              <Text style={styles.sellBtnText}>＋ Sell</Text>
            </Pressable>
          </View>

          <Text style={styles.tagline}>Buy & sell — anywhere in the world.</Text>

          <TextInput
            style={styles.search}
            placeholder="Search products, services, businesses…"
            placeholderTextColor="#9aa0a6"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </SafeAreaView>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={p.primary} />
        }>
        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = c === category;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Featured (only when not searching/filtering) */}
        {query === '' && category === 'All' && (
          <>
            <Text style={styles.sectionTitle}>⭐ Featured this week</Text>
            <FeaturedCarousel listings={featured} />
          </>
        )}

        {/* Main grid */}
        <Text style={styles.sectionTitle}>
          {category === 'All' ? 'Browse all' : category}
          {query !== '' ? ` · “${query}”` : ''}
        </Text>

        {loading && results.length === 0 ? (
          <ActivityIndicator style={{ marginTop: 24 }} color={p.primary} />
        ) : results.length === 0 ? (
          <Text style={styles.empty}>
            No listings found. Try another word or category.
          </Text>
        ) : (
          <View style={styles.grid}>
            {results.map((l) => (
              <View key={l.id} style={styles.gridItem}>
                <ListingCard listing={l} />
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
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
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 4,
  },
  brandLockup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tagline: {
    fontSize: 12,
    color: '#E9D5FF',
    fontWeight: '600',
    marginTop: 8,
  },
  sellBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    justifyContent: 'center',
  },
  sellBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
  iconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: p.green,
    borderWidth: 2,
    borderColor: p.primaryDark,
  },
  cartIcon: {
    fontSize: 15,
  },
  search: {
    marginTop: 12,
    backgroundColor: 'rgba(11, 7, 19, 0.55)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  body: {
    paddingTop: 14,
  },
  chips: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: p.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: p.border,
  },
  chipActive: {
    backgroundColor: p.primary,
    borderColor: p.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: p.inkSoft,
  },
  chipTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: p.ink,
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  grid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 14,
  },
  empty: {
    paddingHorizontal: 16,
    color: p.inkSoft,
    fontSize: 14,
  },
});
