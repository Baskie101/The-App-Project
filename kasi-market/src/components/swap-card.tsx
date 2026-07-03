/**
 * 🔄 Swap card — one item on the Swap board.
 *
 * Shows what's on offer, what the owner wants in return, its condition and rough
 * worth. Tapping opens the full detail screen where you can make an offer.
 */

import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette, type Palette } from '@/context/theme';
import { useCurrency } from '@/context/currency';
import type { SwapView } from '@/context/swaps';

const CONDITION_LABEL: Record<SwapView['condition'], string> = {
  new: 'Like new',
  good: 'Good condition',
  fair: 'Fair condition',
};

export function SwapCard({ swap }: { swap: SwapView }) {
  const { display } = useCurrency();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: '/swap/[id]', params: { id: swap.id } })}>
      <View>
        <Image
          source={{ uri: swap.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.swapBadge}>
          <Text style={styles.swapText}>🔄 SWAP</Text>
        </View>
        {swap.hasOffered ? (
          <View style={styles.offeredBadge}>
            <Text style={styles.offeredText}>✓ Offer sent</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {swap.offering}
        </Text>

        <View style={styles.wantsRow}>
          <Text style={styles.wantsLabel}>Wants:</Text>
          <Text style={styles.wantsValue} numberOfLines={1}>{swap.wants}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            📍 {swap.area.split(',')[0]} · {CONDITION_LABEL[swap.condition]}
          </Text>
          <Text style={styles.value}>~{display(swap.estValue, swap.currency)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    card: {
      width: '100%',
      backgroundColor: p.surface,
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: p.border,
    },
    pressed: {
      opacity: 0.9,
    },
    image: {
      width: '100%',
      height: 150,
      backgroundColor: p.surfaceMuted,
    },
    swapBadge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: p.primary,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    swapText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '900',
    },
    offeredBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: p.green,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    offeredText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '800',
    },
    body: {
      padding: 12,
      gap: 5,
    },
    title: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
    },
    wantsRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    wantsLabel: {
      fontSize: 13,
      fontWeight: '800',
      color: p.primary,
    },
    wantsValue: {
      fontSize: 13,
      color: p.ink,
      flexShrink: 1,
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    meta: {
      fontSize: 12,
      color: p.inkSoft,
      flexShrink: 1,
    },
    value: {
      fontSize: 12,
      fontWeight: '800',
      color: p.inkSoft,
    },
  });
