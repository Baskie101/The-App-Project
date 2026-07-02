import { router } from 'expo-router';
import { useState } from 'react';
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

import { Brand } from '@/constants/theme';
import { useAuth, type Role } from '@/context/auth';

// The screen shows one of these at a time.
type Mode = 'menu' | 'login' | 'signup';

export default function AccountScreen() {
  const { user, loading, signUp, login, logout } = useAuth();
  const [mode, setMode] = useState<Mode>('menu');

  // Sign-up defaults to buyer; the menu buttons set the right role before opening.
  const [role, setRole] = useState<Role>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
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
    const res = await signUp({ name, email, password, role });
    setBusy(false);
    if (res.ok) router.back();
    else setError(res.error);
  };

  const handleLogin = async () => {
    setBusy(true);
    setError('');
    const res = await login({ email, password });
    setBusy(false);
    if (res.ok) router.back();
    else setError(res.error);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Brand.primary} />
      </View>
    );
  }

  // ── Already logged in: show a little profile card ──────────────────────────
  if (user) {
    return (
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {user.role === 'seller' ? '🛍️ Seller account' : '🛒 Buyer account'}
          </Text>
        </View>

        {user.role === 'seller' && (
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => {
              router.back();
              router.push('/sell');
            }}>
            <Text style={styles.primaryBtnText}>＋ Post a listing</Text>
          </Pressable>
        )}

        <Pressable
          style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
          onPress={async () => {
            await logout();
          }}>
          <Text style={styles.outlineBtnText}>Log out</Text>
        </Pressable>
      </ScrollView>
    );
  }

  // ── Logged out: menu → login or sign up ────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>Kasi Market</Text>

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
              placeholderTextColor={Brand.inkSoft}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Brand.inkSoft}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password (at least 6 characters)"
              placeholderTextColor={Brand.inkSoft}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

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
              placeholderTextColor={Brand.inkSoft}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Brand.inkSoft}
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

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: {
    padding: 24,
    gap: 14,
    alignItems: 'stretch',
  },
  logo: {
    fontSize: 28,
    fontWeight: '900',
    color: Brand.primary,
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Brand.inkSoft,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 21,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Brand.ink,
    textAlign: 'center',
    marginBottom: 4,
  },
  divider: {
    textAlign: 'center',
    color: Brand.inkSoft,
    marginVertical: 4,
  },
  input: {
    backgroundColor: Brand.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: Brand.ink,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  primaryBtn: {
    backgroundColor: Brand.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  sellerBtn: {
    backgroundColor: Brand.primaryDark,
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
    borderColor: Brand.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: Brand.ink,
    fontWeight: '700',
    fontSize: 15,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.6 },
  link: {
    color: Brand.primary,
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
    borderColor: Brand.border,
    alignItems: 'center',
  },
  roleOptionActive: {
    backgroundColor: Brand.primaryLight,
    borderColor: Brand.primary,
  },
  roleOptionText: {
    color: Brand.inkSoft,
    fontWeight: '700',
  },
  roleOptionTextActive: {
    color: Brand.ink,
  },
  // Logged-in profile
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 999,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 12,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: Brand.ink,
    textAlign: 'center',
  },
  email: {
    fontSize: 14,
    color: Brand.inkSoft,
    textAlign: 'center',
  },
  roleBadge: {
    alignSelf: 'center',
    backgroundColor: Brand.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 8,
  },
  roleBadgeText: {
    color: Brand.ink,
    fontWeight: '700',
  },
});
