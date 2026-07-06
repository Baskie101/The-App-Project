/**
 * 🔐 The login / sign-up form — shared so there is ONE auth screen used both by
 * the first-run login gate (`app/login.tsx`) and the account modal
 * (`app/account.tsx`). Call `onDone` after a successful login or sign-up; each
 * caller decides where to go next (into the app, or just close the modal).
 */

import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BrandWordmark } from '@/components/brand-wordmark';
import { useAuth, type Role } from '@/context/auth';
import { usePalette, type Palette } from '@/context/theme';

// The form shows one of these at a time.
type Mode = 'menu' | 'login' | 'signup';

export function AuthForm({ onDone }: { onDone: () => void }) {
  const { signUp, login } = useAuth();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const [mode, setMode] = useState<Mode>('menu');

  // Sign-up defaults to buyer; the menu buttons set the right role before opening.
  const [role, setRole] = useState<Role>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [optIn, setOptIn] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setOptIn(true);
    setError('');
  };

  const openSignup = (r: Role) => {
    resetForm();
    setRole(r);
    setMode('signup');
  };

  const openLogin = () => {
    resetForm();
    setMode('login');
  };

  const handleSignup = async () => {
    setBusy(true);
    setError('');
    const res = await signUp({ name, email, password, role, marketingOptIn: optIn });
    setBusy(false);
    if (res.ok) onDone();
    else setError(res.error);
  };

  const handleLogin = async () => {
    setBusy(true);
    setError('');
    const res = await login({ email, password });
    setBusy(false);
    if (res.ok) onDone();
    else setError(res.error);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrap}>
          <BrandWordmark size={30} colorA={p.ink} colorB={p.primary} gap={12} />
        </View>

        {mode === 'menu' && (
          <>
            <Text style={styles.subtitle}>
              Join the marketplace. Buy from anyone, or sell your own products
              and services.
            </Text>

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => openSignup('buyer')}>
              <Text style={styles.primaryBtnText}>🛒 Create a buyer account</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.sellerBtn, pressed && styles.pressed]}
              onPress={() => openSignup('seller')}>
              <Text style={styles.primaryBtnText}>🛍️ Create a seller account</Text>
            </Pressable>

            <Text style={styles.divider}>— or —</Text>

            <Pressable
              style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
              onPress={openLogin}>
              <Text style={styles.outlineBtnText}>I already have an account · Log in</Text>
            </Pressable>
          </>
        )}

        {mode === 'signup' && (
          <>
            <Text style={styles.formTitle}>
              {role === 'seller' ? 'Create a seller account' : 'Create a buyer account'}
            </Text>

            {/* Let them switch buyer/seller without going back. */}
            <View style={styles.roleToggle}>
              <Pressable
                style={[styles.roleOption, role === 'buyer' && styles.roleOptionActive]}
                onPress={() => setRole('buyer')}>
                <Text style={[styles.roleOptionText, role === 'buyer' && styles.roleOptionTextActive]}>
                  🛒 Buyer
                </Text>
              </Pressable>
              <Pressable
                style={[styles.roleOption, role === 'seller' && styles.roleOptionActive]}
                onPress={() => setRole('seller')}>
                <Text style={[styles.roleOptionText, role === 'seller' && styles.roleOptionTextActive]}>
                  🛍️ Seller
                </Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={p.inkSoft}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={p.inkSoft}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password (at least 6 characters)"
              placeholderTextColor={p.inkSoft}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Mailing-list opt-in. Tick = OK to email them deals & updates. */}
            <Pressable
              style={styles.optInRow}
              onPress={() => setOptIn((v) => !v)}
              hitSlop={6}>
              <View style={[styles.checkbox, optIn && styles.checkboxOn]}>
                {optIn ? <Text style={styles.checkboxTick}>✓</Text> : null}
              </View>
              <Text style={styles.optInText}>
                📧 Keep me updated with deals and news by email
              </Text>
            </Pressable>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, busy && styles.disabled]}
              disabled={busy}
              onPress={handleSignup}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryBtnText}>Create account</Text>
              )}
            </Pressable>

            <Pressable onPress={openLogin}>
              <Text style={styles.link}>Already have an account? Log in</Text>
            </Pressable>
          </>
        )}

        {mode === 'login' && (
          <>
            <Text style={styles.formTitle}>Welcome back 👋</Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={p.inkSoft}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={p.inkSoft}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, busy && styles.disabled]}
              disabled={busy}
              onPress={handleLogin}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryBtnText}>Log in</Text>
              )}
            </Pressable>

            <Pressable onPress={() => setMode('menu')}>
              <Text style={styles.link}>New here? Create an account</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: {
      padding: 24,
      gap: 14,
      alignItems: 'stretch',
    },
    logoWrap: {
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 15,
      color: p.inkSoft,
      textAlign: 'center',
      marginBottom: 8,
      lineHeight: 21,
    },
    formTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: p.ink,
      textAlign: 'center',
      marginBottom: 4,
    },
    divider: {
      textAlign: 'center',
      color: p.inkSoft,
      marginVertical: 4,
    },
    input: {
      backgroundColor: p.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      color: p.ink,
      borderWidth: 1,
      borderColor: p.border,
    },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    sellerBtn: {
      backgroundColor: p.primaryDark,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: '#fff',
      fontWeight: '800',
      fontSize: 15,
    },
    outlineBtn: {
      borderWidth: 1.5,
      borderColor: p.border,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
    },
    outlineBtnText: {
      color: p.ink,
      fontWeight: '700',
      fontSize: 15,
    },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.6 },
    link: {
      color: p.primary,
      textAlign: 'center',
      fontWeight: '700',
      marginTop: 6,
    },
    error: {
      color: '#FCA5A5',
      fontSize: 14,
      textAlign: 'center',
    },
    roleToggle: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 4,
    },
    roleOption: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: p.border,
      alignItems: 'center',
    },
    roleOptionActive: {
      backgroundColor: p.primaryLight,
      borderColor: p.primary,
    },
    roleOptionText: {
      color: p.inkSoft,
      fontWeight: '700',
    },
    roleOptionTextActive: {
      color: p.ink,
    },
    optInRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 2,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: p.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxOn: {
      backgroundColor: p.primary,
      borderColor: p.primary,
    },
    checkboxTick: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 14,
    },
    optInText: {
      flex: 1,
      color: p.inkSoft,
      fontSize: 14,
      lineHeight: 19,
    },
  });
