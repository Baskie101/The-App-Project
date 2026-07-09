import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  CURRENCY_LIST,
  DEFAULT_CURRENCY,
  formatMoney,
  type CurrencyCode,
} from '@/constants/currencies';
import { calculateFees, SELLER_COMMISSION_RATE } from '@/constants/fees';
import { usePalette, type Palette } from '@/context/theme';
import { useListings } from '@/context/listings';
import { CATEGORIES } from '@/data/listings';

const PICKABLE = CATEGORIES.filter((c) => c !== 'All');

export default function SellScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { addListing, source } = useListings();

  const [business, setBusiness] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [agreementTerms, setAgreementTerms] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const priceValue = parseFloat(price.replace(',', '.'));
  const validPrice = !Number.isNaN(priceValue) && priceValue > 0;
  const sellerEstimate = validPrice ? calculateFees(priceValue) : null;
  const canSubmit =
    !!business.trim() &&
    !!title.trim() &&
    !!price.trim() &&
    !Number.isNaN(priceValue) &&
    priceValue > 0 &&
    !!category &&
    !!country.trim() &&
    !!phone.trim();

  const submit = async () => {
    if (!canSubmit || submitting) {
      Alert.alert('Almost there!', 'Please fill in the fields marked with *.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await addListing({
        business: business.trim(),
        title: title.trim(),
        price: priceValue,
        currency,
        category,
        location: location.trim() || country.trim(),
        country: country.trim(),
        phone: phone.trim(),
        description: description.trim(),
        agreementTerms: agreementTerms.trim() || undefined,
      });

      const where =
        source === 'supabase'
          ? 'It’s now live for shoppers worldwide.'
          : 'It’s saved on this device and now showing in the app.';

      Alert.alert('Listing posted! 🎉', `"${created.title}" is up. ${where}`, [
        {
          text: 'View it',
          onPress: () =>
            router.replace({
              pathname: '/listing/[id]',
              params: { id: created.id },
            }),
        },
        { text: 'Done', style: 'cancel', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert(
        'Could not post',
        e instanceof Error ? e.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>List your product</Text>
        <Text style={styles.sub}>
          Sell to buyers around the world. It’s free to post.
        </Text>

        <Field label="Business / seller name *">
          <TextInput
            style={styles.input}
            placeholder="e.g. Brooklyn Leather Co."
            placeholderTextColor="#9aa0a6"
            value={business}
            onChangeText={setBusiness}
          />
        </Field>

        <Field label="What are you selling? *">
          <TextInput
            style={styles.input}
            placeholder="e.g. Handmade Leather Tote Bag"
            placeholderTextColor="#9aa0a6"
            value={title}
            onChangeText={setTitle}
          />
        </Field>

        <Field label="Price *">
          <TextInput
            style={styles.input}
            placeholder="e.g. 89"
            placeholderTextColor="#9aa0a6"
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
          />
          {sellerEstimate ? (
            <Text style={styles.priceHint}>
              💰 You’ll receive about{' '}
              <Text style={styles.priceHintStrong}>
                {formatMoney(sellerEstimate.sellerPayout, currency)}
              </Text>{' '}
              per sale — Kasi Exchange keeps a small{' '}
              {Math.round(SELLER_COMMISSION_RATE * 100)}% (
              {formatMoney(sellerEstimate.sellerCommission, currency)}).
            </Text>
          ) : null}
        </Field>

        <Field label="Currency *">
          <View style={styles.chips}>
            {CURRENCY_LIST.map((c) => {
              const active = c.code === currency;
              return (
                <Pressable
                  key={c.code}
                  onPress={() => setCurrency(c.code)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c.flag} {c.code}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Category *">
          <View style={styles.chips}>
            {PICKABLE.map((c) => {
              const active = c === category;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="City">
          <TextInput
            style={styles.input}
            placeholder="e.g. New York"
            placeholderTextColor="#9aa0a6"
            value={location}
            onChangeText={setLocation}
          />
        </Field>

        <Field label="Country *">
          <TextInput
            style={styles.input}
            placeholder="e.g. United States"
            placeholderTextColor="#9aa0a6"
            value={country}
            onChangeText={setCountry}
          />
        </Field>

        <Field label="WhatsApp / Phone (with country code) *">
          <TextInput
            style={styles.input}
            placeholder="e.g. 12025550143"
            placeholderTextColor="#9aa0a6"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </Field>

        <Field label="Description">
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Tell buyers what makes it great…"
            placeholderTextColor="#9aa0a6"
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </Field>

        <Field label="Your trade agreement (optional)">
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder={
              'Set your own conditions for this product, e.g.\n' +
              '• Sold as-is, no refunds\n' +
              '• 50% deposit to reserve\n' +
              '• Buyer collects within 3 days'
            }
            placeholderTextColor="#9aa0a6"
            multiline
            value={agreementTerms}
            onChangeText={setAgreementTerms}
          />
          <Text style={styles.priceHint}>
            📝 These terms become part of the agreement both of you sign when
            someone buys this product. Leave blank to use the standard agreement.
          </Text>
        </Field>

        <Pressable
          style={({ pressed }) => [
            styles.submit,
            (!canSubmit || submitting) && styles.submitDisabled,
            pressed && canSubmit && !submitting && { opacity: 0.85 },
          ]}
          onPress={submit}>
          <Text style={styles.submitText}>
            {submitting ? 'Posting…' : 'Post my listing'}
          </Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: p.surface },
  body: { padding: 16 },
  heading: { fontSize: 22, fontWeight: '900', color: p.ink },
  sub: { fontSize: 14, color: p.inkSoft, marginTop: 4, marginBottom: 12 },
  field: { marginTop: 14 },
  label: { fontSize: 13, fontWeight: '800', color: p.ink, marginBottom: 6 },
  input: {
    backgroundColor: p.surfaceMuted,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: p.ink,
    borderWidth: 1,
    borderColor: p.border,
  },
  textarea: { height: 110, textAlignVertical: 'top' },
  priceHint: {
    fontSize: 12,
    color: p.inkSoft,
    marginTop: 6,
    lineHeight: 17,
  },
  priceHintStrong: {
    color: p.green,
    fontWeight: '900',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: p.surfaceMuted,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: p.border,
  },
  chipActive: { backgroundColor: p.primary, borderColor: p.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: p.inkSoft },
  chipTextActive: { color: '#fff' },
  submit: {
    marginTop: 24,
    backgroundColor: p.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: p.glow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  submitDisabled: { backgroundColor: '#3A2E52', shadowOpacity: 0, elevation: 0 },
  submitText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
