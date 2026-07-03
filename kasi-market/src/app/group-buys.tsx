/**
 * 🤝 Group Buy hub — browse every active stokvel-style bulk deal.
 *
 * Opened from the bottom bar. Explains the idea in one line, then lists all the
 * open group buys as cards. Tapping a card opens its detail screen where you can
 * join. Uses the app's default purple header (so there's a back button).
 */

import { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GroupBuyCard } from '@/components/group-buy-card';
import { useGroupBuys } from '@/context/group-buys';
import { usePalette, type Palette } from '@/context/theme';

export default function GroupBuysScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { groupBuys, loading } = useGroupBuys();

  const joinedCount = groupBuys.filter((g) => g.isJoined).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}>
      {/* One-line explainer of what this is. */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Club together, buy in bulk 🤝</Text>
        <Text style={styles.heroBody}>
          Join neighbours to hit a bulk target and unlock a lower price for
          everyone — stokvel style. The fuller the group, the bigger the saving.
        </Text>
        {joinedCount > 0 ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              You’ve joined {joinedCount} group{joinedCount === 1 ? '' : 's'}
            </Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={p.primary} />
      ) : (
        <View style={styles.list}>
          {groupBuys.map((deal) => (
            <GroupBuyCard key={deal.id} deal={deal} />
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
