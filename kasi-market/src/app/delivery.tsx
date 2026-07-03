/**
 * 📦 Delivery board — browse parcels & errands to deliver for cash.
 *
 * Opened from the Home shortcuts. Explains the idea in one line, then lists all
 * the open delivery jobs as cards. Tapping a card opens its detail screen where
 * you can accept it. Uses the app's default purple header (so there's a back
 * button).
 */

import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DeliveryJobCard } from '@/components/delivery-job-card';
import { useDeliveryJobs } from '@/context/delivery-jobs';
import { usePalette, type Palette } from '@/context/theme';

export default function DeliveryScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { jobs, loading } = useDeliveryJobs();

  const acceptedCount = jobs.filter((j) => j.isAccepted).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}>
      {/* One-line explainer of what this is. */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Earn cash delivering nearby 📦</Text>
        <Text style={styles.heroBody}>
          People near you need parcels and errands moved. Accept a job, arrange
          the pickup, deliver it, and earn — all on your own time.
        </Text>
        {acceptedCount > 0 ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              You’ve accepted {acceptedCount} job{acceptedCount === 1 ? '' : 's'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Post your own delivery request. */}
      <Pressable
        style={({ pressed }) => [styles.requestBtn, pressed && { opacity: 0.9 }]}
        onPress={() => router.push('/delivery-request')}>
        <Text style={styles.requestText}>➕ Request a delivery</Text>
        <Text style={styles.requestSub}>Need something moved? Post it for a driver.</Text>
      </Pressable>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={p.primary} />
      ) : (
        <View style={styles.list}>
          {jobs.map((job) => (
            <DeliveryJobCard key={job.id} job={job} />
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
    requestBtn: {
      backgroundColor: p.primary,
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 16,
      alignItems: 'center',
      gap: 2,
      marginBottom: 16,
    },
    requestText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '900',
    },
    requestSub: {
      color: 'rgba(255,255,255,0.85)',
      fontSize: 12,
      fontWeight: '600',
    },
    list: {
      gap: 14,
    },
  });
