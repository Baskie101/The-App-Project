/**
 * 🔀 Buyer / Seller toggle — the little segmented switch in the header.
 *
 * Shows which view you're in and lets you flip between the buyer dashboard
 * (browse & shop) and the seller dashboard (your shop). Tapping a side both
 * remembers the choice (via `useMode`) and takes you to that dashboard.
 */

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useMode, type ViewMode } from '@/context/mode';

export function RoleToggle() {
  const { mode, setMode } = useMode();

  const go = (next: ViewMode) => {
    if (next === mode) return;
    setMode(next);
    // Buyer lives in the tabs; seller has its own dashboard screen.
    router.replace(next === 'seller' ? '/seller' : '/(tabs)');
  };

  return (
    <View style={styles.track}>
      <Segment
        label="Buyer"
        icon="🛍️"
        active={mode === 'buyer'}
        onPress={() => go('buyer')}
      />
      <Segment
        label="Seller"
        icon="🏪"
        active={mode === 'seller'}
        onPress={() => go('seller')}
      />
    </View>
  );
}

function Segment({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.segment,
        active && styles.segmentActive,
        pressed && { opacity: 0.85 },
      ]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: 'rgba(11, 7, 19, 0.45)',
    borderRadius: 999,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 999,
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
  },
  icon: {
    fontSize: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.75)',
  },
  labelActive: {
    color: '#3B1E6D',
  },
});
