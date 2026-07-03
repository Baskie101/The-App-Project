/**
 * 🔄 Swap board — browse items to trade without cash.
 *
 * Opened from the Home shortcuts. Explains the idea in one line, then lists all
 * the open swaps as cards. Tapping a card opens its detail screen where you can
 * make an offer. Uses the app's default purple header (so there's a back button).
 */

import { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SwapCard } from '@/components/swap-card';
import { useSwaps } from '@/context/swaps';
import { usePalette, type Palette } from '@/context/theme';

export default function SwapsScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { swaps, loading } = useSwaps();

  const offeredCount = swaps.filter((s) => s.hasOffered).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}>
      {/* One-line explainer of what this is. */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Trade what you have 🔄</Text>
        <Text style={styles.heroBody}>
          No cash? No problem. Swap something you don’t need for something you do —
          straight with a neighbour. See a match and make an offer.
        </Text>
        {offeredCount > 0 ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              You’ve made {offeredCount} offer{offeredCount === 1 ? '' : 's'}
            </Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={p.primary} />
      ) : (
        <View style={styles.list}>
          {swaps.map((swap) => (
            <SwapCard key={swap.id} swap={swap} />
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: p.surfaceMuted,
    },
    body: {
      padding: 16,
    },
    hero: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 6,
      marginBottom: 16,
    },
    heroTitle: {
      fontSize: 18,
      fontWeight: '900',
      color: p.ink,
    },
    heroBody: {
      fontSize: 13,
      lineHeight: 19,
      color: p.inkSoft,
    },
    pill: {
      alignSelf: 'flex-start',
      backgroundColor: p.primaryLight,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginTop: 4,
    },
    pillText: {
      color: p.ink,
      fontSize: 12,
      fontWeight: '800',
    },
    list: {
      gap: 14,
    },
  });
