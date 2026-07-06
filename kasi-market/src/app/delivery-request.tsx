/**
 * 🚗 Request a delivery — post a parcel or errand for a driver to take.
 *
 * You say what needs moving, where it goes, when, and what you'll pay the
 * driver. As you set the pay, we show the split live: what the driver earns,
 * Kasi Exchange's small service fee (our profit), and what you pay in total.
 * Posting saves it to the board where drivers can accept it.
 */

import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { formatMoney } from '@/constants/currencies';
import { calculateDeliveryFees } from '@/constants/fees';
import { type Palette } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useDeliveryJobs } from '@/context/delivery-jobs';
import { usePalette } from '@/context/theme';
import type { DeliverySize } from '@/data/delivery-jobs';

const SIZES: { key: DeliverySize; label: string }[] = [
  { key: 'small', label: 'Small · bag' },
  { key: 'medium', label: 'Medium · car' },
  { key: 'large', label: 'Large · bakkie' },
];

export default function DeliveryRequestScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { user } = useAuth();
  const { addJob } = useDeliveryJobs();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [area, setArea] = useState('');
  const [payText, setPayText] = useState('');
  const [size, setSize] = useState<DeliverySize>('small');
  const [whenNeeded, setWhenNeeded] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pay = Math.max(0, Math.round(Number(payText) || 0));
  const fees = calculateDeliveryFees(pay);

  const submit = async () => {
    setError('');
    if (!title.trim()) return setError('Give your delivery a short title.');
    if (!pickup.trim() || !dropoff.trim())
      return setError('Add both a pickup and a drop-off place.');
    if (!area.trim()) return setError('Add the area (e.g. “Soweto, Gauteng”).');
    if (pay <= 0) return setError('Enter what you’ll pay the driver.');
    if (!whenNeeded.trim()) return setError('Say when it needs to be done.');
    if (!phone.trim()) return setError('Add a contact number so the driver can reach you.');

    setBusy(true);
    const job = await addJob({
      title,
      description,
      pickup,
      dropoff,
      area,
      pay,
      size,
      whenNeeded,
      postedBy: user?.name ?? 'You',
      phone,
    });
    setBusy(false);
    // Show the freshly posted job; back returns to the board.
    router.replace({ pathname: '/delivery/[id]', params: { id: job.id } });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: p.surfaceMuted }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Post a parcel or errand and a driver nearby can pick it up. You pay them
          directly — Kasi Exchange just adds a small service fee.
        </Text>

        <Field label="What needs delivering?">
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Drop off groceries"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="A few details (optional)">
          <TextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            placeholder="Anything the driver should know…"
            placeholderTextColor={p.inkSoft}
            multiline
          />
        </Field>

        <Field label="Pick up from">
          <TextInput
            style={styles.input}
            value={pickup}
            onChangeText={setPickup}
            placeholder="e.g. Maponya Mall"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="Drop off at">
          <TextInput
            style={styles.input}
            value={dropoff}
            onChangeText={setDropoff}
            placeholder="e.g. Zone 4, Pimville"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="Area">
          <TextInput
            style={styles.input}
            value={area}
            onChangeText={setArea}
            placeholder="e.g. Soweto, Gauteng"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="Load size">
          <View style={styles.segment}>
            {SIZES.map((s) => {
              const active = s.key === size;
              return (
                <Pressable
                  key={s.key}
                  onPress={() => setSize(s.key)}
                  style={[styles.segOption, active && styles.segActive]}>
                  <Text style={[styles.segText, active && styles.segTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="When is it needed?">
          <TextInput
            style={styles.input}
            value={whenNeeded}
            onChangeText={setWhenNeeded}
            placeholder="e.g. Today before 5pm"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="Your contact number">
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g. 27821234567"
            placeholderTextColor={p.inkSoft}
            keyboardType="phone-pad"
          />
        </Field>

        <Field label="What will you pay the driver?">
          <TextInput
            style={styles.input}
            value={payText}
            onChangeText={setPayText}
            placeholder="e.g. 60"
            placeholderTextColor={p.inkSoft}
            keyboardType="numeric"
          />
        </Field>

        {/* Live money split — where our profit shows up. */}
        <View style={styles.feeCard}>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Driver earns</Text>
            <Text style={styles.feeValue}>{formatMoney(fees.driverPay, 'ZAR')}</Text>
          </View>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Kasi Exchange service fee</Text>
            <Text style={styles.feeValue}>{formatMoney(fees.serviceFee, 'ZAR')}</Text>
          </View>
          <View style={styles.feeDivider} />
          <View style={styles.feeRow}>
            <Text style={styles.feeTotalLabel}>You pay</Text>
            <Text style={styles.feeTotalValue}>{formatMoney(fees.requesterTotal, 'ZAR')}</Text>
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          disabled={busy}
          style={({ pressed }) => [styles.postBtn, pressed && { opacity: 0.9 }]}
          onPress={submit}>
          <Text style={styles.postText}>{busy ? 'Posting…' : 'Post delivery request'}</Text>
        </Pressable>

        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: {
      padding: 16,
      gap: 14,
    },
    intro: {
      fontSize: 13,
      lineHeight: 19,
      color: p.inkSoft,
    },
    field: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: 14,
      fontWeight: '800',
      color: p.ink,
    },
    input: {
      backgroundColor: p.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: p.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: p.ink,
    },
    multiline: {
      minHeight: 76,
      textAlignVertical: 'top',
    },
    segment: {
      flexDirection: 'row',
      gap: 8,
    },
    segOption: {
      flex: 1,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: p.border,
      alignItems: 'center',
    },
    segActive: {
      backgroundColor: p.primaryLight,
      borderColor: p.primary,
    },
    segText: {
      fontSize: 12,
      fontWeight: '800',
      color: p.inkSoft,
    },
    segTextActive: {
      color: p.ink,
    },
    feeCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    feeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    feeLabel: {
      fontSize: 14,
      color: p.inkSoft,
    },
    feeValue: {
      fontSize: 14,
      fontWeight: '700',
      color: p.ink,
    },
    feeDivider: {
      height: 1,
      backgroundColor: p.border,
      marginVertical: 2,
    },
    feeTotalLabel: {
      fontSize: 15,
      fontWeight: '900',
      color: p.ink,
    },
    feeTotalValue: {
      fontSize: 18,
      fontWeight: '900',
      color: p.primary,
    },
    error: {
      color: '#F87171',
      fontSize: 13,
      fontWeight: '700',
    },
    postBtn: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    postText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 15,
    },
  });
