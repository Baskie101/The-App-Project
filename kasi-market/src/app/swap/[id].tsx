/**
 * 🔄 Swap detail — the full item, with the Make-an-offer button.
 *
 * Shows what's offered, what the owner wants in return, condition and rough
 * worth, how it works, and buttons to message or call the owner and to make (or
 * withdraw) an offer. Making an offer is saved on this phone and opens a
 * WhatsApp message so the two of you can arrange the trade.
 */

import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrency } from '@/context/currency';
import { useSwaps } from '@/context/swaps';
import { usePalette, type Palette } from '@/context/theme';

const CONDITION_LABEL = {
  new: 'Like new',
  good: 'Good condition',
  fair: 'Fair condition',
} as const;

export default function SwapDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { display } = useCurrency();
  const { getById, makeOffer, withdrawOffer } = useSwaps();
  const [busy, setBusy] = useState(false);

  const swap = getById(String(id));

  if (!swap) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>This swap isn’t available.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const messageOwner = () => {
    const text = encodeURIComponent(
      `Hi ${swap.owner}, I’d like to swap for your "${swap.offering}" on Kasi Exchange. ` +
        `You’re after ${swap.wants} — here’s what I can offer…`,
    );
    Linking.openURL(`https://wa.me/${swap.phone}?text=${text}`);
  };

  const offer = async () => {
    setBusy(true);
    if (swap.hasOffered) {
      await withdrawOffer(swap.id);
      setBusy(false);
    } else {
      await makeOffer(swap.id);
      setBusy(false);
      messageOwner(); // open the chat so they can propose their trade
    }
  };

  const call = () => Linking.openURL(`tel:+${swap.phone}`);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View>
          <Image source={{ uri: swap.image }} style={styles.image} contentFit="cover" />
          <View style={styles.swapBadge}>
            <Text style={styles.swapText}>🔄 SWAP</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{swap.title}</Text>
          <Text style={styles.owner}>👤 {swap.owner} · 📍 {swap.area}</Text>

          {/* Offering ⇄ Wants */}
          <View style={styles.tradeCard}>
            <View style={styles.tradeCol}>
              <Text style={styles.tradeLabel}>They’re offering</Text>
              <Text style={styles.tradeValue}>{swap.offering}</Text>
            </View>
            <Text style={styles.tradeArrow}>🔄</Text>
            <View style={styles.tradeCol}>
              <Text style={styles.tradeLabel}>Wants in return</Text>
              <Text style={[styles.tradeValue, { color: p.primary }]}>{swap.wants}</Text>
            </View>
          </View>

          {/* Quick facts */}
          <View style={styles.factsRow}>
            <View style={styles.factCard}>
              <Text style={styles.factLabel}>Condition</Text>
              <Text style={styles.factValue}>{CONDITION_LABEL[swap.condition]}</Text>
            </View>
            <View style={styles.factCard}>
              <Text style={styles.factLabel}>Rough worth</Text>
              <Text style={styles.factValue}>{display(swap.estValue, swap.currency)}</Text>
            </View>
          </View>

          <Text style={styles.description}>{swap.description}</Text>

          {/* How it works */}
          <View style={styles.howCard}>
            <Text style={styles.howTitle}>How swapping works</Text>
            <Step p={p} n="1" text="Make an offer — this opens a chat with the owner." />
            <Step p={p} n="2" text="Agree on a fair trade together over WhatsApp." />
            <Step p={p} n="3" text="Meet up, check each other’s items, and swap. No cash needed." />
          </View>

          <Text style={styles.safety}>
            🛡️ Stay safe: meet in a public place, and see the item in person before
            you hand yours over.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      <View style={styles.actionBar}>
        <SafeAreaView edges={['bottom']}>
          <View style={styles.row}>
            <Pressable
              style={({ pressed }) => [styles.callBtn, pressed && { opacity: 0.85 }]}
              onPress={call}>
              <Text style={styles.callText}>📞 Call</Text>
            </Pressable>
            <Pressable
              disabled={busy}
              style={({ pressed }) => [
                styles.offerBtn,
                swap.hasOffered && styles.withdrawBtn,
                pressed && { opacity: 0.9 },
              ]}
              onPress={offer}>
              <Text style={[styles.offerText, swap.hasOffered && styles.withdrawText]}>
                {swap.hasOffered ? '✓ Offer sent · tap to withdraw' : '🔄 Make an offer'}
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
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
    swapBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: p.primary,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    swapText: {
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
    owner: {
      fontSize: 13,
      color: p.inkSoft,
      marginTop: -6,
    },
    tradeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
    },
    tradeCol: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
    },
    tradeLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
      textAlign: 'center',
    },
    tradeValue: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
      textAlign: 'center',
    },
    tradeArrow: {
      fontSize: 18,
      marginHorizontal: 8,
    },
    factsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    factCard: {
      flex: 1,
      backgroundColor: p.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: p.border,
      padding: 12,
      alignItems: 'center',
      gap: 2,
    },
    factLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: p.inkSoft,
    },
    factValue: {
      fontSize: 15,
      fontWeight: '900',
      color: p.ink,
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
    safety: {
      fontSize: 13,
      lineHeight: 19,
      color: p.inkSoft,
    },
    actionBar: {
      paddingHorizontal: 14,
      paddingTop: 12,
      backgroundColor: p.surface,
      borderTopWidth: 1,
      borderTopColor: p.border,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    callBtn: {
      paddingHorizontal: 20,
      justifyContent: 'center',
      backgroundColor: p.surfaceMuted,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: p.border,
    },
    callText: {
      color: p.ink,
      fontWeight: '800',
      fontSize: 14,
    },
    offerBtn: {
      flex: 1,
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    withdrawBtn: {
      backgroundColor: p.primaryLight,
    },
    offerText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 15,
    },
    withdrawText: {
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
