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

import { CurrencySwitcher } from '@/components/currency-switcher';
import { FeaturedCarousel } from '@/components/featured-carousel';
import { ListingCard } from '@/components/listing-card';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useCart } from '@/context/cart';
import { useListings } from '@/context/listings';
import { CATEGORIES } from '@/data/listings';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);
  const cart = useCart();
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

  return (
    <View style={styles.screen}>
      {/* Branded header */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.logo}>Kasi Market</Text>
              <Text style={styles.tagline}>Buy & sell — anywhere in the world.</Text>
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
            <Pressable
              style={({ pressed }) => [styles.cartBtn, pressed && { opacity: 0.85 }]}
              onPress={() => router.push('/cart')}>
              <Text style={styles.cartIcon}>🛒</Text>
              {cart.count > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cart.count}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>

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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Brand.primary} />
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
          <ActivityIndicator style={{ marginTop: 24 }} color={Brand.primary} />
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Brand.surfaceMuted,
  },
  header: {
    backgroundColor: Brand.primaryDark,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: Brand.glow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  logo: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 0.3,
  },
  tagline: {
    fontSize: 12,
    color: '#E9D5FF',
    fontWeight: '600',
  },
  sellBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sellBtnText: {
    color: Brand.primary,
    fontWeight: '800',
    fontSize: 14,
  },
  cartBtn: {
    backgroundColor: '#fff',
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    backgroundColor: '#fff',
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: Brand.green,
    borderWidth: 2,
    borderColor: Brand.primaryDark,
  },
  cartIcon: {
    fontSize: 18,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Brand.green,
    minWidth: 20,
    height: 20,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: Brand.primary,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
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
    backgroundColor: Brand.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  chipActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.inkSoft,
  },
  chipTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Brand.ink,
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
    color: Brand.inkSoft,
    fontSize: 14,
  },
});
