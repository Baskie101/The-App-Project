/**
 * ℹ️ About Us — the app's front door / story.
 *
 * A read-only, scrollable info page that tells people what Kasi Exchange is,
 * who it's for (everyone — rural or city, any skin colour), that any kind of
 * business is welcome, and the different ways people can earn cash on it.
 *
 * Uses the app's default purple stack header (so there's a title + back button)
 * and the same palette-driven card style as the rest of the app.
 */

import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { usePalette, type Palette } from '@/context/theme';

/** One money-making path, shown as a row in the "Ways to earn" card. */
type EarnWay = { emoji: string; title: string; body: string };

const EARN_WAYS: EarnWay[] = [
  {
    emoji: '🛍️',
    title: 'Sell your products or services',
    body: 'List what you make, grow or offer, and get paid right in the app.',
  },
  {
    emoji: '📦',
    title: 'Deliver and earn cash',
    body: 'Pick up delivery jobs near you and get paid to drop off orders.',
  },
  {
    emoji: '🤝',
    title: 'Group Buys — save together',
    body: 'Club together with others to buy in bulk and unlock lower prices.',
  },
  {
    emoji: '🔄',
    title: 'Swap what you have',
    body: 'No cash right now? Trade something you don’t need for something you do.',
  },
];

export default function AboutScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Welcome to Kasi Exchange 👋</Text>
        <Text style={styles.heroBody}>
          Kasi Exchange is a marketplace where anyone can sell, buy and trade —
          from anywhere in the world. Whether you’re starting a hustle from home
          or growing a real business, this is your place to reach customers and
          make money.
        </Text>
      </View>

      {/* ── Who it's for ─────────────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Built for everyone 🌍</Text>
        <Text style={styles.cardBody}>
          From the rural village to the busy city, from the township to the
          suburbs — this marketplace is for all of us. Black, white or any shade
          in between, young or old, big shop or small hustle: if you’ve got
          something to sell or something to buy, you belong here.
        </Text>
        <Text style={styles.cardBody}>
          Everyone gets the same open door. No one is left out.
        </Text>
      </View>

      {/* ── Any business welcome ─────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Any kind of business fits 🏪</Text>
        <Text style={styles.cardBody}>
          Spaza shops, hair stylists, farmers, bakers, tailors, tech founders,
          weekend hustlers and big established brands — every kind of business is
          welcome. Products or services, big or small, part-time or full-time:
          you can set up and start selling.
        </Text>
      </View>

      {/* ── Ways to earn cash ────────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ways to earn cash 💰</Text>
        <Text style={styles.cardBody}>
          Kasi Exchange is built to help you make money. Here are the ways to
          bring in cash:
        </Text>
        <View style={styles.earnList}>
          {EARN_WAYS.map((w) => (
            <View key={w.title} style={styles.earnRow}>
              <Text style={styles.earnEmoji}>{w.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.earnTitle}>{w.title}</Text>
                <Text style={styles.earnBody}>{w.body}</Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={styles.note}>
          To keep the app running, Kasi Exchange only takes a small service fee
          on in-app sales — a tiny slice split fairly, so it stays cheap for both
          buyers and sellers while everyone keeps earning.
        </Text>
      </View>

      {/* ── Mission / closing ────────────────────────────────────────── */}
      <View style={styles.mission}>
        <Text style={styles.missionTitle}>Our mission</Text>
        <Text style={styles.missionBody}>
          To build real opportunity for kasi businesses — and for everyone,
          everywhere. When your business grows, your family and your community
          grow with it. That’s what we’re here for. ✊
        </Text>
      </View>

      {/* Gentle nudge to start. */}
      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={() => router.push('/sell')}>
        <Text style={styles.ctaText}>Start selling ＋</Text>
      </Pressable>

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
      gap: 14,
    },
    hero: {
      backgroundColor: p.primary,
      borderRadius: 16,
      padding: 18,
      gap: 8,
    },
    heroTitle: {
      fontSize: 20,
      fontWeight: '900',
      color: '#fff',
    },
    heroBody: {
      fontSize: 14,
      lineHeight: 21,
      color: '#F3E8FF',
    },
    card: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '900',
      color: p.ink,
    },
    cardBody: {
      fontSize: 14,
      lineHeight: 21,
      color: p.inkSoft,
    },
    earnList: {
      gap: 12,
      marginTop: 4,
    },
    earnRow: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'flex-start',
    },
    earnEmoji: {
      fontSize: 22,
      width: 28,
      textAlign: 'center',
    },
    earnTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: p.ink,
    },
    earnBody: {
      fontSize: 13,
      lineHeight: 19,
      color: p.inkSoft,
      marginTop: 2,
    },
    note: {
      fontSize: 12,
      lineHeight: 18,
      color: p.inkSoft,
      fontStyle: 'italic',
      marginTop: 4,
    },
    mission: {
      backgroundColor: p.primaryLight,
      borderRadius: 16,
      padding: 16,
      gap: 6,
    },
    missionTitle: {
      fontSize: 15,
      fontWeight: '900',
      color: p.ink,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    missionBody: {
      fontSize: 14,
      lineHeight: 21,
      color: p.ink,
    },
    cta: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    ctaText: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '800',
    },
    pressed: {
      opacity: 0.85,
    },
  });
