import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type Palette } from '@/constants/theme';
import { useCart } from '@/context/cart';
import { usePalette } from '@/context/theme';
import { useTransactions } from '@/context/transactions';

// The real navigation tab(s), in order (left side of the bar).
const TABS: Record<string, { label: string; icon: number }> = {
  index: { label: 'Home', icon: require('@/assets/images/tabIcons/home.png') },
};

/**
 * Kasi Exchange's own bottom bar — replaces the OS-native tab bar so we control
 * icon size, colours and branding. Home sits on the left; Trades, the Cart and
 * Settings open their own screens. The Cart shows a live item-count badge, and
 * Trades opens your past transactions. Colours follow the active dark/light theme.
 */
function KasiTabBar({ state, navigation }: BottomTabBarProps) {
  const cart = useCart();
  const { pending } = useTransactions();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {/* The real tabs (Home, Categories) */}
      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null; // ignore anything that isn't a listed tab
        const focused = state.index === index;
        const color = focused ? p.primary : p.inkSoft;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}>
            <Image
              source={meta.icon}
              style={styles.icon}
              tintColor={color}
              contentFit="contain"
            />
            <Text style={[styles.label, { color }]}>{meta.label}</Text>
          </Pressable>
        );
      })}

      {/* Trades — your past transactions, with a "needs your attention" badge */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          pending.length > 0
            ? `Transactions, ${pending.length} awaiting you`
            : 'Transactions'
        }
        style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        onPress={() => router.push('/transactions')}>
        <View>
          <Text style={styles.emojiIcon}>🧾</Text>
          {pending.length > 0 ? (
            <View style={styles.alertBadge}>
              <Text style={styles.badgeText}>{pending.length}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.label, { color: p.inkSoft }]}>Transactions</Text>
      </Pressable>

      {/* Cart, with a live item-count badge */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}
        style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        onPress={() => router.push('/cart')}>
        <View>
          <Text style={styles.emojiIcon}>🛒</Text>
          {cart.count > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cart.count}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.label, { color: p.inkSoft }]}>Cart</Text>
      </Pressable>

      {/* Settings */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        onPress={() => router.push('/settings')}>
        <Text style={styles.emojiIcon}>⚙️</Text>
        <Text style={[styles.label, { color: p.inkSoft }]}>Settings</Text>
      </Pressable>
    </View>
  );
}

export default function AppTabs() {
  return (
    <Tabs
      tabBar={(props) => <KasiTabBar {...props} />}
      screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
    </Tabs>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: p.surface,
      borderTopWidth: 1,
      borderTopColor: p.border,
      paddingHorizontal: 8,
      paddingTop: 10,
    },
    item: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
    },
    pressed: {
      opacity: 0.7,
    },
    icon: {
      width: 22,
      height: 22,
    },
    emojiIcon: {
      fontSize: 21,
      textAlign: 'center',
    },
    label: {
      fontSize: 11,
      fontWeight: '700',
    },
    badge: {
      position: 'absolute',
      top: -6,
      right: -11,
      backgroundColor: p.green,
      minWidth: 18,
      height: 18,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 2,
      borderColor: p.surface,
    },
    // Red "needs your attention" badge on the Trades tab.
    alertBadge: {
      position: 'absolute',
      top: -6,
      right: -11,
      backgroundColor: '#EF4444',
      minWidth: 18,
      height: 18,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 2,
      borderColor: p.surface,
    },
    badgeText: {
      color: '#fff',
      fontSize: 10,
      fontWeight: '900',
    },
  });
