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

import { ListingCard } from '@/components/listing-card';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/cart';
import { useListings } from '@/context/listings';
import { CATEGORIES } from '@/data/listings';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);
  const cart = useCart();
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredRow}>
              {featured.map((l) => (
                <View key={l.id} style={styles.featuredItem}>
                  <ListingCard listing={l} />
                </View>
              ))}
            </ScrollView>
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
    backgroundColor: Brand.primary,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
    color: '#FFE5D0',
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
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Brand.ink,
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
    backgroundColor: '#fff',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  chipActive: {
    backgroundColor: Brand.ink,
    borderColor: Brand.ink,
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
  featuredRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  featuredItem: {
    width: 230,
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
