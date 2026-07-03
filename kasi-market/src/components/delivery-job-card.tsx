/**
 * 📦 Delivery-job card — one job on the Delivery board.
 *
 * Shows what needs moving, how much the courier earns, the pickup → drop-off
 * route, the distance and when it's needed. Tapping opens the full detail
 * screen where you can accept it.
 */

import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette, type Palette } from '@/context/theme';
import { useCurrency } from '@/context/currency';
import type { DeliveryJobView } from '@/context/delivery-jobs';

const SIZE_LABEL: Record<DeliveryJobView['size'], string> = {
  small: 'Small load',
  medium: 'Medium load',
  large: 'Large load',
};

export function DeliveryJobCard({ job }: { job: DeliveryJobView }) {
  const { display } = useCurrency();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() =>
        router.push({ pathname: '/delivery/[id]', params: { id: job.id } })
      }>
      <View>
        <Image
          source={{ uri: job.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.payBadge}>
          <Text style={styles.payText}>EARN {display(job.pay, job.currency)}</Text>
        </View>
        {job.isAccepted ? (
          <View style={styles.acceptedBadge}>
            <Text style={styles.acceptedText}>✓ You're delivering this</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {job.title}
        </Text>

        {/* Pickup → drop-off route */}
        <View style={styles.route}>
          <Text style={styles.routeText} numberOfLines={1}>
            🟢 {job.pickup}
          </Text>
          <Text style={styles.routeText} numberOfLines={1}>
            🔴 {job.dropoff}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.meta}>📏 {job.distanceKm}km · {SIZE_LABEL[job.size]}</Text>
          <Text style={styles.when} numberOfLines={1}>⏰ {job.whenNeeded}</Text>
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
    payBadge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: p.green,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    payText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '900',
    },
    acceptedBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: p.primary,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    acceptedText: {
      color: '#fff',
      fontSize: 11,
      fontWeight: '800',
    },
    body: {
      padding: 12,
      gap: 6,
    },
    title: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
    },
    route: {
      gap: 2,
    },
    routeText: {
      fontSize: 13,
      color: p.inkSoft,
      fontWeight: '600',
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    meta: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
      flexShrink: 1,
    },
    when: {
      fontSize: 12,
      fontWeight: '700',
      color: p.primary,
      flexShrink: 1,
    },
  });
