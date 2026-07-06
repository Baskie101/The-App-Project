/**
 * 🧭 Service shortcuts — a row of quick links to Kasi Exchange's community ways
 * to trade: Group Buys, Swap, and Deliver. Shown on the Home screen so people
 * discover these beyond the classic buy-and-sell grid.
 *
 * Each card just pushes to its hub screen. Kept intentionally simple so it's
 * easy to add another one later.
 */

import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette, type Palette } from '@/context/theme';

type Shortcut = {
  emoji: string;
  label: string;
  hint: string;
  route: '/group-buys' | '/swaps' | '/delivery' | '/about';
};

const SHORTCUTS: Shortcut[] = [
  { emoji: '🤝', label: 'Group Buys', hint: 'Buy in bulk', route: '/group-buys' },
  { emoji: '🔄', label: 'Swap', hint: 'Trade, no cash', route: '/swaps' },
  { emoji: '📦', label: 'Deliver', hint: 'Earn cash', route: '/delivery' },
  { emoji: 'ℹ️', label: 'About', hint: 'Our story', route: '/about' },
];

export function ServiceShortcuts() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <View style={styles.row}>
      {SHORTCUTS.map((s) => (
        <Pressable
          key={s.route}
          accessibilityRole="button"
          accessibilityLabel={`${s.label} — ${s.hint}`}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          onPress={() => router.push(s.route)}>
          <Text style={styles.emoji}>{s.emoji}</Text>
          <Text style={styles.label} numberOfLines={1}>{s.label}</Text>
          <Text style={styles.hint} numberOfLines={1}>{s.hint}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 16,
    },
    card: {
      flex: 1,
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      paddingVertical: 14,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 3,
    },
    pressed: {
      opacity: 0.85,
    },
    emoji: {
      fontSize: 24,
    },
    label: {
      fontSize: 13,
      fontWeight: '800',
      color: p.ink,
    },
    hint: {
      fontSize: 11,
      fontWeight: '600',
      color: p.inkSoft,
    },
  });
