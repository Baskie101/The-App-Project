/**
 * 📧 "Join the mailing list" box — a drop-in email capture you can place on any
 * screen (Settings, Home, a promo banner…). Someone typing their email here is
 * clearly asking to hear from you, so it counts as a marketing opt-in.
 *
 * Emails go to the same central list as sign-ups (src/data/audience.ts): this
 * phone while testing, or your Supabase cloud list once your keys are added.
 */

import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { type Palette } from '@/constants/theme';
import { usePalette } from '@/context/theme';
import { audience } from '@/data/audience';

const looksLikeEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim());

export function MailingListSignup({ source = 'newsletter-box' }: { source?: string }) {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async () => {
    if (!looksLikeEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await audience.subscribe({ email, marketingOptIn: true, source });
      setDone(true);
    } catch {
      setError('Could not sign you up right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <View style={styles.card}>
        <Text style={styles.doneTitle}>🎉 You're on the list!</Text>
        <Text style={styles.hint}>
          Thanks — we'll email you deals and news. You can unsubscribe anytime.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>📧 Stay in the loop</Text>
      <Text style={styles.hint}>
        Get the best deals and new features straight to your inbox.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Your email"
        placeholderTextColor={p.inkSoft}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }, busy && { opacity: 0.6 }]}
        disabled={busy}
        onPress={handleSubscribe}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign me up</Text>}
      </Pressable>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    card: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 10,
    },
    title: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
    },
    doneTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: p.green,
    },
    hint: {
      fontSize: 13,
      color: p.inkSoft,
      lineHeight: 18,
    },
    input: {
      backgroundColor: p.surfaceMuted,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: p.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: p.ink,
    },
    error: {
      color: '#F87171',
      fontSize: 13,
      fontWeight: '600',
    },
    btn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: 'center',
    },
    btnText: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '800',
    },
  });
