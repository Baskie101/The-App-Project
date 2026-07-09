/**
 * 🤝 Make a deal — the guided step between contacting a seller and signing.
 *
 * After the buyer has talked to the seller (Call / WhatsApp on the listing),
 * this is the one thing they fill in before the agreement: the "meet & pay"
 * plan — where and when they'll meet, how payment happens, and who delivers.
 * The item and price carry over automatically from the listing.
 *
 * Pressing "Continue to agreement" records the trade (current user = buyer)
 * and drops both people into the signable agreement — the last step before the
 * deal is done.
 */

import { router, Stack, useLocalSearchParams } from 'expo-router';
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
import { useAuth } from '@/context/auth';
import { useListings } from '@/context/listings';
import { usePalette, type Palette } from '@/context/theme';
import { useTransactions } from '@/context/transactions';
import {
  FULFILMENT_LABELS,
  PAYMENT_LABELS,
  type Fulfilment,
  type PaymentMethod,
} from '@/data/transactions';

const PAYMENTS = Object.entries(PAYMENT_LABELS) as [PaymentMethod, string][];
const FULFILMENTS = Object.entries(FULFILMENT_LABELS) as [Fulfilment, string][];

export default function MakeDealScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getById } = useListings();
  const { user } = useAuth();
  const { record } = useTransactions();

  const listing = getById(String(id));

  const [meetPlace, setMeetPlace] = useState('');
  const [meetTime, setMeetTime] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash-on-collection');
  const [fulfilment, setFulfilment] = useState<Fulfilment>('buyer-collects');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // No listing → nothing to make a deal on.
  if (!listing) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerTitle}>This listing isn’t available.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  // You need an account so you can sign your side of the agreement.
  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerEmoji}>🔒</Text>
        <Text style={styles.centerTitle}>Log in to make a deal</Text>
        <Text style={styles.centerText}>
          You sign the agreement with your name, so you’ll need to be logged in
          first. It only takes a moment.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.push('/account')}>
          <Text style={styles.primaryBtnText}>Go to login</Text>
        </Pressable>
      </View>
    );
  }

  const continueToAgreement = async () => {
    setError('');
    if (!meetPlace.trim()) return setError('Add where you’ll meet.');
    if (!meetTime.trim()) return setError('Add when you’ll meet.');

    setBusy(true);
    const txId = await record({
      currency: listing.currency,
      items: [{ title: listing.title, quantity: 1, price: listing.price }],
      total: listing.price,
      seller: { name: listing.business, phone: listing.phone },
      sellerTerms: listing.agreementTerms,
      deal: {
        meetPlace: meetPlace.trim(),
        meetTime: meetTime.trim(),
        payment,
        fulfilment,
      },
    });
    setBusy(false);

    if (!txId) {
      setError('Something went wrong. Please try again.');
      return;
    }
    // Straight to the agreement; back returns to the listing, not this form.
    router.replace({ pathname: '/transaction/[id]', params: { id: txId } });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: p.surfaceMuted }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: 'Make a deal' }} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Step marker so it's clear this is a short flow. */}
        <Text style={styles.step}>Step 1 of 2 · Meet &amp; pay</Text>
        <Text style={styles.intro}>
          Sort out how you’ll meet and pay {listing.business}. Next you’ll both
          sign the agreement — that’s the last step.
        </Text>

        {/* What you're dealing on — carried over from the listing. */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>You’re buying</Text>
          <Text style={styles.summaryTitle}>{listing.title}</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summarySeller}>from {listing.business}</Text>
            <Text style={styles.summaryPrice}>
              {formatMoney(listing.price, listing.currency)}
            </Text>
          </View>
        </View>

        <Field label="Where will you meet?">
          <TextInput
            style={styles.input}
            value={meetPlace}
            onChangeText={setMeetPlace}
            placeholder="e.g. Maponya Mall main entrance"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="When will you meet?">
          <TextInput
            style={styles.input}
            value={meetTime}
            onChangeText={setMeetTime}
            placeholder="e.g. Saturday around 2pm"
            placeholderTextColor={p.inkSoft}
          />
        </Field>

        <Field label="How will you pay?">
          <View style={styles.options}>
            {PAYMENTS.map(([key, label]) => {
              const active = key === payment;
              return (
                <Pressable
                  key={key}
                  onPress={() => setPayment(key)}
                  style={[styles.option, active && styles.optionActive]}>
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Who handles delivery?">
          <View style={styles.options}>
            {FULFILMENTS.map(([key, label]) => {
              const active = key === fulfilment;
              return (
                <Pressable
                  key={key}
                  onPress={() => setFulfilment(key)}
                  style={[styles.option, active && styles.optionActive]}>
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          disabled={busy}
          style={({ pressed }) => [styles.continueBtn, pressed && { opacity: 0.9 }]}
          onPress={continueToAgreement}>
          <Text style={styles.continueText}>
            {busy ? 'Setting up…' : 'Continue to agreement →'}
          </Text>
        </Pressable>

        <Text style={styles.footNote}>
          Nothing is final yet — you’ll both review and sign on the next screen.
        </Text>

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
    body: { padding: 16, gap: 14 },
    step: {
      fontSize: 12,
      fontWeight: '800',
      color: p.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    intro: { fontSize: 13, lineHeight: 19, color: p.inkSoft },
    summaryCard: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 4,
    },
    summaryLabel: { fontSize: 12, fontWeight: '700', color: p.inkSoft },
    summaryTitle: { fontSize: 17, fontWeight: '900', color: p.ink },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 2,
    },
    summarySeller: { fontSize: 13, color: p.inkSoft, fontWeight: '600' },
    summaryPrice: { fontSize: 16, fontWeight: '900', color: p.primary },
    field: { gap: 6 },
    fieldLabel: { fontSize: 14, fontWeight: '800', color: p.ink },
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
    options: { gap: 8 },
    option: {
      paddingVertical: 13,
      paddingHorizontal: 14,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: p.border,
      backgroundColor: p.surface,
    },
    optionActive: {
      backgroundColor: p.primaryLight,
      borderColor: p.primary,
    },
    optionText: { fontSize: 14, fontWeight: '700', color: p.inkSoft },
    optionTextActive: { color: p.ink },
    error: { color: '#F87171', fontSize: 13, fontWeight: '700' },
    continueBtn: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 4,
    },
    continueText: { color: '#fff', fontWeight: '900', fontSize: 15 },
    footNote: {
      fontSize: 12,
      color: p.inkSoft,
      textAlign: 'center',
      lineHeight: 17,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 12,
      backgroundColor: p.surfaceMuted,
    },
    centerEmoji: { fontSize: 44 },
    centerTitle: { fontSize: 18, fontWeight: '900', color: p.ink, textAlign: 'center' },
    centerText: {
      fontSize: 14,
      color: p.inkSoft,
      textAlign: 'center',
      lineHeight: 20,
    },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 13,
      paddingHorizontal: 24,
      alignItems: 'center',
      marginTop: 4,
    },
    primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  });
