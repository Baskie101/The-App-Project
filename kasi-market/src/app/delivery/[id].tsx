/**
 * 📦 Delivery-job detail — the full job, with the Accept button.
 *
 * Shows what needs moving, how much you earn, the pickup → drop-off route, size
 * and timing, how it works, and buttons to message or call the poster and to
 * accept (or release) the job. Accepting is saved on this phone.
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

import { formatMoney } from '@/constants/currencies';
import { calculateDeliveryFees } from '@/constants/fees';
import { useCurrency } from '@/context/currency';
import { useDeliveryJobs, type DeliveryStatus } from '@/context/delivery-jobs';
import { usePalette, type Palette } from '@/context/theme';

const SIZE_LABEL = {
  small: 'Small — fits in a bag',
  medium: 'Medium — needs a car',
  large: 'Large — needs a bakkie',
} as const;

export default function DeliveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { display } = useCurrency();
  const { getById, accept, release } = useDeliveryJobs();
  const [busy, setBusy] = useState(false);

  const job = getById(String(id));

  if (!job) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>This delivery job isn’t available.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  // job is guaranteed non-null past the early return above.
  const fees = calculateDeliveryFees(job.pay);

  const toggleAccept = async () => {
    setBusy(true);
    if (job.isAccepted) await release(job.id);
    else await accept(job.id);
    setBusy(false);
  };

  const call = () => Linking.openURL(`tel:+${job.phone}`);
  const whatsapp = () => {
    const text = encodeURIComponent(
      `Hi ${job.postedBy}, I can deliver your "${job.title}" on Kasi Exchange. When can I collect it?`,
    );
    Linking.openURL(`https://wa.me/${job.phone}?text=${text}`);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View>
          <Image source={{ uri: job.image }} style={styles.image} contentFit="cover" />
          <View style={styles.payBadge}>
            <Text style={styles.payText}>EARN {display(job.pay, job.currency)}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.poster}>👤 {job.postedBy} · 📍 {job.area}</Text>

          {/* Pickup & drop-off */}
          <View style={styles.routeCard}>
            <View style={styles.routeRow}>
              <Text style={styles.routeDot}>🟢</Text>
              <View style={styles.routeCol}>
                <Text style={styles.routeLabel}>Pick up from</Text>
                <Text style={styles.routePlace}>{job.pickup}</Text>
              </View>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routeRow}>
              <Text style={styles.routeDot}>🔴</Text>
              <View style={styles.routeCol}>
                <Text style={styles.routeLabel}>Drop off at</Text>
                <Text style={styles.routePlace}>{job.dropoff}</Text>
              </View>
            </View>
          </View>

          {/* Quick facts */}
          <View style={styles.factsRow}>
            <View style={styles.factCard}>
              <Text style={styles.factLabel}>Distance</Text>
              <Text style={styles.factValue}>{job.distanceKm} km</Text>
            </View>
            <View style={styles.factCard}>
              <Text style={styles.factLabel}>Load size</Text>
              <Text style={styles.factValue}>{job.size}</Text>
            </View>
            <View style={styles.factCard}>
              <Text style={styles.factLabel}>You earn</Text>
              <Text style={[styles.factValue, { color: p.green }]}>
                {display(job.pay, job.currency)}
              </Text>
            </View>
          </View>

          <View style={styles.whenCard}>
            <Text style={styles.whenLabel}>⏰ When it’s needed</Text>
            <Text style={styles.whenValue}>{job.whenNeeded}</Text>
            <Text style={styles.sizeNote}>{SIZE_LABEL[job.size]}</Text>
          </View>

          {/* Payment split — driver keeps their pay; Kasi adds a small fee. */}
          <View style={styles.payCard}>
            <View style={styles.payRow}>
              <Text style={styles.payRowLabel}>Driver earns</Text>
              <Text style={[styles.payRowValue, { color: p.green }]}>
                {formatMoney(fees.driverPay, job.currency)}
              </Text>
            </View>
            <View style={styles.payRow}>
              <Text style={styles.payRowLabel}>Kasi Exchange service fee</Text>
              <Text style={styles.payRowValue}>
                {formatMoney(fees.serviceFee, job.currency)}
              </Text>
            </View>
            <View style={styles.payDivider} />
            <View style={styles.payRow}>
              <Text style={styles.payTotalLabel}>Requester pays</Text>
              <Text style={styles.payTotalValue}>
                {formatMoney(fees.requesterTotal, job.currency)}
              </Text>
            </View>
          </View>

          <Text style={styles.description}>{job.description}</Text>

          {/* How it works */}
          <View style={styles.howCard}>
            <Text style={styles.howTitle}>How delivering works</Text>
            <Step p={p} n="1" text="Accept the job — this lets you save it and message the poster." />
            <Step p={p} n="2" text="Agree the pickup time and payment directly with them." />
            <Step p={p} n="3" text="Collect, deliver, and get paid on drop-off. Simple." />
          </View>

          <Text style={styles.safety}>
            🛡️ Stay safe: meet in public spots where you can, and agree how you’ll
            be paid before you collect.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      <View style={styles.actionBar}>
        <SafeAreaView edges={['bottom']}>
          <View style={styles.contactRow}>
            <Pressable
              style={({ pressed }) => [styles.callBtn, pressed && { opacity: 0.85 }]}
              onPress={call}>
              <Text style={styles.callText}>📞 Call</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.waBtn, pressed && { opacity: 0.85 }]}
              onPress={whatsapp}>
              <Text style={styles.waText}>💬 WhatsApp</Text>
            </Pressable>
          </View>
          <Pressable
            disabled={busy}
            style={({ pressed }) => [
              styles.acceptBtn,
              job.isAccepted && styles.releaseBtn,
              pressed && { opacity: 0.9 },
            ]}
            onPress={toggleAccept}>
            <Text style={[styles.acceptText, job.isAccepted && styles.releaseText]}>
              {job.isAccepted ? '✓ You’ve accepted · tap to release' : 'Accept this delivery'}
            </Text>
          </Pressable>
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
    payBadge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: p.green,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    payText: {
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
    poster: {
      fontSize: 13,
      color: p.inkSoft,
      marginTop: -6,
    },
    routeCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
    },
    routeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    routeDot: {
      fontSize: 16,
    },
    routeCol: {
      flex: 1,
      gap: 2,
    },
    routeLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
    },
    routePlace: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
    },
    routeLine: {
      height: 18,
      width: 1,
      backgroundColor: p.border,
      marginLeft: 7,
      marginVertical: 4,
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
      textTransform: 'capitalize',
    },
    whenCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 3,
    },
    whenLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: p.inkSoft,
    },
    whenValue: {
      fontSize: 16,
      fontWeight: '800',
      color: p.ink,
    },
    sizeNote: {
      fontSize: 13,
      color: p.inkSoft,
      marginTop: 2,
    },
    payCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    payRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    payRowLabel: {
      fontSize: 14,
      color: p.inkSoft,
    },
    payRowValue: {
      fontSize: 14,
      fontWeight: '700',
      color: p.ink,
    },
    payDivider: {
      height: 1,
      backgroundColor: p.border,
      marginVertical: 2,
    },
    payTotalLabel: {
      fontSize: 15,
      fontWeight: '900',
      color: p.ink,
    },
    payTotalValue: {
      fontSize: 16,
      fontWeight: '900',
      color: p.primary,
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
    contactRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 10,
    },
    callBtn: {
      flex: 1,
      backgroundColor: p.surfaceMuted,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: p.border,
    },
    callText: {
      color: p.ink,
      fontWeight: '800',
      fontSize: 14,
    },
    waBtn: {
      flex: 1,
      backgroundColor: p.green,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: 'center',
    },
    waText: {
      color: '#fff',
      fontWeight: '800',
      fontSize: 14,
    },
    acceptBtn: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    releaseBtn: {
      backgroundColor: p.primaryLight,
    },
    acceptText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 15,
    },
    releaseText: {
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
