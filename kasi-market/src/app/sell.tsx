import { router } from 'expo-router';
import { useState } from 'react';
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

import { Brand } from '@/constants/theme';
import { CATEGORIES } from '@/data/listings';

const PICKABLE = CATEGORIES.filter((c) => c !== 'All');

export default function SellScreen() {
  const [business, setBusiness] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');

  const canSubmit =
    business.trim() && title.trim() && price.trim() && category && phone.trim();

  const submit = () => {
    if (!canSubmit) {
      Alert.alert('Almost there!', 'Please fill in the required fields marked with *.');
      return;
    }
    Alert.alert(
      'Listing ready! 🎉',
      `"${title}" by ${business} looks great.\n\nRight now this is a preview. Next step we connect the database so your listing goes live for real customers to see.`,
      [{ text: 'Got it', onPress: () => router.back() }],
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>List your business</Text>
        <Text style={styles.sub}>
          Show the whole kasi what you’re selling. It’s free to post.
        </Text>

        <Field label="Business name *">
          <TextInput
            style={styles.input}
            placeholder="e.g. Mama Thandi's Kitchen"
            placeholderTextColor="#9aa0a6"
            value={business}
            onChangeText={setBusiness}
          />
        </Field>

        <Field label="What are you selling? *">
          <TextInput
            style={styles.input}
            placeholder="e.g. Full Kota Combo"
            placeholderTextColor="#9aa0a6"
            value={title}
            onChangeText={setTitle}
          />
        </Field>

        <Field label="Price (R) *">
          <TextInput
            style={styles.input}
            placeholder="e.g. 45"
            placeholderTextColor="#9aa0a6"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />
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

        <Field label="Location">
          <TextInput
            style={styles.input}
            placeholder="e.g. Soweto, JHB"
            placeholderTextColor="#9aa0a6"
            value={location}
            onChangeText={setLocation}
          />
        </Field>

        <Field label="WhatsApp / Phone number *">
          <TextInput
            style={styles.input}
            placeholder="e.g. 0821234567"
            placeholderTextColor="#9aa0a6"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </Field>

        <Field label="Description">
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Tell customers what makes it great…"
            placeholderTextColor="#9aa0a6"
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </Field>

        <Pressable
          style={({ pressed }) => [
            styles.submit,
            !canSubmit && styles.submitDisabled,
            pressed && canSubmit && { opacity: 0.85 },
          ]}
          onPress={submit}>
          <Text style={styles.submitText}>Post my listing</Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.surface },
  body: { padding: 16 },
  heading: { fontSize: 22, fontWeight: '900', color: Brand.ink },
  sub: { fontSize: 14, color: Brand.inkSoft, marginTop: 4, marginBottom: 12 },
  field: { marginTop: 14 },
  label: { fontSize: 13, fontWeight: '800', color: Brand.ink, marginBottom: 6 },
  input: {
    backgroundColor: Brand.surfaceMuted,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Brand.ink,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  textarea: { height: 110, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: Brand.surfaceMuted,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  chipActive: { backgroundColor: Brand.primary, borderColor: Brand.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: Brand.inkSoft },
  chipTextActive: { color: '#fff' },
  submit: {
    marginTop: 24,
    backgroundColor: Brand.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitDisabled: { backgroundColor: '#F0C3A0' },
  submitText: { color: '#fff', fontWeight: '900', fontSize: 16 },
});
