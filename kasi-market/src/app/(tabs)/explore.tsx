import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListingCard } from '@/components/listing-card';
import { usePalette, type Palette } from '@/context/theme';
import { useListings } from '@/context/listings';
import { CATEGORIES } from '@/data/listings';

const ICONS: Record<string, string> = {
  All: '🛍️',
  Food: '🍔',
  Fashion: '👗',
  Beauty: '💅',
  Electronics: '📱',
  Services: '🛠️',
  Home: '🏠',
  Crafts: '🧶',
};

export default function CategoriesScreen() {
  const [category, setCategory] = useState<string>('All');
  const { listings } = useListings();

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of CATEGORIES) {
      map[c] = c === 'All' ? listings.length : listings.filter((l) => l.category === c).length;
    }
    return map;
  }, [listings]);

  const results = useMemo(
    () =>
      category === 'All'
        ? listings
        : listings.filter((l) => l.category === category),
    [listings, category],
  );

  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <SafeAreaView edges={['top']}>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Find exactly what you need</Text>
        </SafeAreaView>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}>
        <View style={styles.tiles}>
          {CATEGORIES.map((c) => {
            const active = c === category;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[styles.tile, active && styles.tileActive]}>
                <Text style={styles.tileIcon}>{ICONS[c] ?? '🏷️'}</Text>
                <Text style={[styles.tileText, active && styles.tileTextActive]}>
                  {c}
                </Text>
                <Text style={[styles.tileCount, active && styles.tileTextActive]}>
                  {counts[c]} listings
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>
          {ICONS[category] ?? ''} {category}
        </Text>

        <View style={styles.grid}>
          {results.map((l) => (
            <View key={l.id} style={styles.gridItem}>
              <ListingCard listing={l} />
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: p.surfaceMuted },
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
  title: { fontSize: 24, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 12, color: '#E9D5FF', fontWeight: '600' },
  body: { paddingTop: 14 },
  tiles: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  tile: {
    width: '31%',
    backgroundColor: p.surface,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: p.border,
  },
  tileActive: {
    backgroundColor: p.primary,
    borderColor: p.primary,
    shadowColor: p.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  tileIcon: { fontSize: 26, marginBottom: 6 },
  tileText: { fontSize: 13, fontWeight: '800', color: p.ink },
  tileCount: { fontSize: 10, color: p.inkSoft, marginTop: 2 },
  tileTextActive: { color: '#fff' },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: p.ink,
    paddingHorizontal: 16,
    marginTop: 22,
    marginBottom: 10,
  },
  grid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: { width: '48%', marginBottom: 14 },
});
