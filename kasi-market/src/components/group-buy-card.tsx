/**
 * 🤝 Group-buy card — one deal in the Group Buy hub.
 *
 * Shows the product, how much the group saves, a progress bar towards the
 * target, and how much time is left. Tapping opens the full detail screen.
 */

import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette, type Palette } from '@/context/theme';
import { useCurrency } from '@/context/currency';
import type { GroupBuyView } from '@/context/group-buys';

export function GroupBuyCard({ deal }: { deal: GroupBuyView }) {
  const { display } = useCurrency();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  const unlocked = deal.status === 'unlocked';

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() =>
        router.push({ pathname: '/group-buy/[id]', params: { id: deal.id } })
      }>
      <View>
        <Image
          source={{ uri: deal.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.savingsBadge}>
          <Text style={styles.savingsText}>SAVE {deal.savingsPct}%</Text>
        </View>
        {deal.isJoined ? (
          <View style={styles.joinedBadge}>
            <Text style={styles.joinedText}>✓ You're in</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {deal.title}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.groupPrice}>{display(deal.groupPrice, deal.currency)}</Text>
          <Text style={styles.retailPrice}>{display(deal.retailPrice, deal.currency)}</Text>
          <Text style={styles.unit}>{deal.unit}</Text>
        </View>

        <Text style={styles.organizer} numberOfLines={1}>
          🤝 {deal.organizer} · 📍 {deal.location.split(',')[0]}
        </Text>

        {/* Progress towards the target */}
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${Math.round(deal.progress * 100)}%` },
              unlocked && styles.fillUnlocked,
            ]}
          />
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.progressText, unlocked && styles.unlockedText]}>
            {unlocked
              ? '🎉 Unlocked!'
              : `${deal.joinedCount}/${deal.target} joined · ${deal.remaining} to go`}
          </Text>
          <Text style={styles.days}>⏳ {deal.endsInDays}d left</Text>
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
    savingsBadge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: p.green,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    savingsText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '900',
    },
    joinedBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: p.primary,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    joinedText: {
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
    priceRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
    },
    groupPrice: {
      fontSize: 18,
      fontWeight: '900',
      color: p.primary,
    },
    retailPrice: {
      fontSize: 13,
      color: p.inkSoft,
      textDecorationLine: 'line-through',
    },
    unit: {
      fontSize: 12,
      color: p.inkSoft,
    },
    organizer: {
      fontSize: 12,
      color: p.inkSoft,
    },
    track: {
      height: 8,
      borderRadius: 999,
      backgroundColor: p.primaryLight,
      overflow: 'hidden',
      marginTop: 4,
    },
    fill: {
      height: '100%',
      borderRadius: 999,
      backgroundColor: p.primary,
    },
    fillUnlocked: {
      backgroundColor: p.green,
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressText: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
      flexShrink: 1,
    },
    unlockedText: {
      color: p.green,
    },
    days: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
    },
  });
