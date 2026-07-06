/**
 * 🤝 Group-buy detail — the full deal, with the Join button.
 *
 * Shows the product, how the group price compares to buying alone, a live
 * progress bar towards the target, how it works, and a button to join (or leave)
 * the group. There's also an "Invite" button that opens the phone's share sheet
 * so you can pull friends in — which is exactly how these deals fill up.
 */

import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { formatMoney } from '@/constants/currencies';
import { useCurrency } from '@/context/currency';
import { useGroupBuys } from '@/context/group-buys';
import { usePalette, type Palette } from '@/context/theme';

export default function GroupBuyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { display } = useCurrency();
  const { getById, join, leave } = useGroupBuys();
  const [busy, setBusy] = useState(false);

  const deal = getById(String(id));

  if (!deal) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>This group buy isn’t available.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const unlocked = deal.status === 'unlocked';
  const saveEach = deal.retailPrice - deal.groupPrice;

  const toggleJoin = async () => {
    setBusy(true);
    if (deal.isJoined) await leave(deal.id);
    else await join(deal.id);
    setBusy(false);
  };

  const invite = async () => {
    try {
      await Share.share({
        message:
          `Let's buy together and save! "${deal.title}" on Kasi Exchange — ` +
          `group price ${formatMoney(deal.groupPrice, deal.currency)} ${deal.unit} ` +
          `(normally ${formatMoney(deal.retailPrice, deal.currency)}). ` +
          `${deal.remaining} more needed to unlock it. 🤝`,
      });
    } catch {
      // user dismissed the share sheet — nothing to do
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View>
          <Image source={{ uri: deal.image }} style={styles.image} contentFit="cover" />
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsText}>SAVE {deal.savingsPct}%</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{deal.title}</Text>
          <Text style={styles.organizer}>
            🤝 {deal.organizer} · 📍 {deal.location}
          </Text>

          {/* Price comparison */}
          <View style={styles.priceCard}>
            <View style={styles.priceCol}>
              <Text style={styles.priceLabel}>Group price</Text>
              <Text style={styles.groupPrice}>{display(deal.groupPrice, deal.currency)}</Text>
              <Text style={styles.unit}>{deal.unit}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View style={styles.priceCol}>
              <Text style={styles.priceLabel}>On your own</Text>
              <Text style={styles.retailPrice}>{display(deal.retailPrice, deal.currency)}</Text>
              <Text style={styles.saveNote}>
                Save {display(saveEach, deal.currency)}
              </Text>
            </View>
          </View>

          {/* Progress */}
          <View style={styles.progressCard}>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.round(deal.progress * 100)}%` },
                  unlocked && styles.fillUnlocked,
                ]}
              />
            </View>
            <View style={styles.progressRow}>
              <Text style={[styles.progressBig, unlocked && styles.unlockedText]}>
                {unlocked
                  ? '🎉 Target reached — price unlocked!'
                  : `${deal.joinedCount} of ${deal.target} joined`}
              </Text>
              <Text style={styles.days}>⏳ {deal.endsInDays}d left</Text>
            </View>
            {!unlocked ? (
              <Text style={styles.remaining}>
                Just {deal.remaining} more {deal.remaining === 1 ? 'person' : 'people'} to
                unlock the group price for everyone.
              </Text>
            ) : (
              <Text style={styles.remainingUnlocked}>
                Everyone who joins now gets the group price. 🙌
              </Text>
            )}
          </View>

          <Text style={styles.description}>{deal.description}</Text>

          {/* How it works */}
          <View style={styles.howCard}>
            <Text style={styles.howTitle}>How group buying works</Text>
            <Step p={p} n="1" text="Join the group — no money is taken yet." />
            <Step
              p={p}
              n="2"
              text={`Once ${deal.target} people join, the group price unlocks for all.`}
            />
            <Step
              p={p}
              n="3"
              text="The organiser arranges collection or delivery and payment."
            />
          </View>
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      <View style={styles.actionBar}>
        <Pressable
          style={({ pressed }) => [styles.inviteBtn, pressed && { opacity: 0.85 }]}
          onPress={invite}>
          <Text style={styles.inviteText}>Invite</Text>
        </Pressable>
        <Pressable
          disabled={busy}
          style={({ pressed }) => [
            styles.joinBtn,
            deal.isJoined && styles.leaveBtn,
            pressed && { opacity: 0.9 },
          ]}
          onPress={toggleJoin}>
          <Text style={[styles.joinText, deal.isJoined && styles.leaveText]}>
            {deal.isJoined ? '✓ You’re in · tap to leave' : 'Join this group buy'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Step({ p, n, text }: { p: Palette; n: string; text: string }) {
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.step}>
      <View style={styles.stepNum}>
        <Text style={styles.stepNumText}>{n}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: p.surfaceMuted,
    },
    body: {
      paddingBottom: 24,
    },
    image: {
      width: '100%',
      height: 240,
      backgroundColor: p.surface,
    },
    savingsBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: p.green,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    savingsText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '900',
    },
    content: {
      padding: 16,
      gap: 12,
    },
    title: {
      fontSize: 22,
      fontWeight: '900',
      color: p.ink,
    },
    organizer: {
      fontSize: 13,
      color: p.inkSoft,
      marginTop: -6,
    },
    priceCard: {
      flexDirection: 'row',
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
    },
    priceCol: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    priceDivider: {
      width: 1,
      backgroundColor: p.border,
      marginHorizontal: 8,
    },
    priceLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
    },
    groupPrice: {
      fontSize: 24,
      fontWeight: '900',
      color: p.primary,
    },
    retailPrice: {
      fontSize: 20,
      fontWeight: '700',
      color: p.inkSoft,
      textDecorationLine: 'line-through',
    },
    unit: {
      fontSize: 12,
      color: p.inkSoft,
    },
    saveNote: {
      fontSize: 12,
      fontWeight: '800',
      color: p.green,
    },
    progressCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    track: {
      height: 12,
      borderRadius: 999,
      backgroundColor: p.primaryLight,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: 999,
      backgroundColor: p.primary,
    },
    fillUnlocked: {
      backgroundColor: p.green,
    },
    progressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressBig: {
      fontSize: 14,
      fontWeight: '800',
      color: p.ink,
      flexShrink: 1,
    },
    unlockedText: {
      color: p.green,
    },
    days: {
      fontSize: 13,
      fontWeight: '700',
      color: p.inkSoft,
    },
    remaining: {
      fontSize: 13,
      color: p.inkSoft,
      lineHeight: 18,
    },
    remainingUnlocked: {
      fontSize: 13,
      color: p.green,
      fontWeight: '700',
    },
    description: {
      fontSize: 14,
      lineHeight: 21,
      color: p.ink,
    },
    howCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 10,
    },
    howTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
      marginBottom: 2,
    },
    step: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    stepNum: {
      width: 24,
      height: 24,
      borderRadius: 999,
      backgroundColor: p.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepNumText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '900',
    },
    stepText: {
      flex: 1,
      fontSize: 13,
      color: p.ink,
      lineHeight: 18,
    },
    actionBar: {
      flexDirection: 'row',
      gap: 10,
      padding: 14,
      paddingBottom: 24,
      backgroundColor: p.surface,
      borderTopWidth: 1,
      borderTopColor: p.border,
    },
    inviteBtn: {
      paddingHorizontal: 20,
      justifyContent: 'center',
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: p.primary,
    },
    inviteText: {
      color: p.primary,
      fontWeight: '800',
      fontSize: 15,
    },
    joinBtn: {
      flex: 1,
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    leaveBtn: {
      backgroundColor: p.primaryLight,
    },
    joinText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 15,
    },
    leaveText: {
      color: p.ink,
    },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 14,
      paddingHorizontal: 24,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: '#fff',
      fontWeight: '800',
      fontSize: 15,
    },
    notFound: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      padding: 24,
      backgroundColor: p.surfaceMuted,
    },
    notFoundText: {
      fontSize: 15,
      color: p.inkSoft,
    },
  });
