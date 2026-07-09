import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { type Palette } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { usePalette, useThemeMode } from '@/context/theme';

export default function SettingsScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { mode, setMode } = useThemeMode();
  const { user, logout } = useAuth();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        {/* ── Appearance ───────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Theme</Text>
          <Text style={styles.cardHint}>Choose how Kasi Exchange looks.</Text>
          <View style={styles.segment}>
            <Pressable
              style={[styles.segmentOption, mode === 'dark' && styles.segmentActive]}
              onPress={() => setMode('dark')}>
              <Text
                style={[
                  styles.segmentText,
                  mode === 'dark' && styles.segmentTextActive,
                ]}>
                🌙 Dark
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segmentOption, mode === 'light' && styles.segmentActive]}
              onPress={() => setMode('light')}>
              <Text
                style={[
                  styles.segmentText,
                  mode === 'light' && styles.segmentTextActive,
                ]}>
                ☀️ Light
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ── Profile ──────────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Your profile</Text>
        {user ? (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
            onPress={() => router.push('/edit-profile')}>
            <View style={styles.rowAvatar}>
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={styles.rowAvatarImage}
                  contentFit="cover"
                />
              ) : (
                <Text style={styles.rowAvatarText}>
                  {(user.name.trim()[0] ?? '🙂').toUpperCase()}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{user.name}</Text>
              <Text style={styles.rowSubtitle}>Edit profile</Text>
            </View>
            <Text style={styles.rowChevron}>›</Text>
          </Pressable>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardHint}>
              Log in to edit your name and email.
            </Text>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
              onPress={() => router.push('/account')}>
              <Text style={styles.primaryBtnText}>Go to login</Text>
            </Pressable>
          </View>
        )}

        {user && (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
            onPress={async () => {
              await logout();
            }}>
            <View style={styles.rowAvatar}>
              <Text style={styles.rowAvatarText}>↩︎</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Log out</Text>
              <Text style={styles.rowSubtitle}>Sign out of your account</Text>
            </View>
            <Text style={styles.rowChevron}>›</Text>
          </Pressable>
        )}

        {/* ── Your activity ────────────────────────────────────────── */}
        {user && (
          <>
            <Text style={styles.sectionTitle}>Your activity</Text>
            <Pressable
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
              onPress={() => router.push('/transactions')}>
              <View style={styles.rowAvatar}>
                <Text style={styles.rowAvatarText}>🧾</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Trade history</Text>
                <Text style={styles.rowSubtitle}>
                  Past trades &amp; signed agreements
                </Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </Pressable>
          </>
        )}

        {/* ── About ────────────────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>About</Text>
        <Pressable
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
          onPress={() => router.push('/about')}>
          <View style={styles.rowAvatar}>
            <Text style={styles.rowAvatarText}>ℹ️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>About Us</Text>
            <Text style={styles.rowSubtitle}>What Kasi Exchange is all about</Text>
          </View>
          <Text style={styles.rowChevron}>›</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: {
      padding: 20,
      gap: 10,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '800',
      color: p.inkSoft,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginTop: 12,
      marginBottom: 2,
    },
    card: {
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 16,
      gap: 8,
    },
    cardLabel: {
      fontSize: 14,
      fontWeight: '800',
      color: p.ink,
    },
    cardHint: {
      fontSize: 13,
      color: p.inkSoft,
      marginBottom: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: p.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: p.border,
      padding: 14,
    },
    rowAvatar: {
      width: 44,
      height: 44,
      borderRadius: 999,
      backgroundColor: p.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowAvatarText: {
      fontSize: 18,
      fontWeight: '800',
      color: '#fff',
    },
    rowAvatarImage: {
      width: 44,
      height: 44,
      borderRadius: 999,
    },
    rowTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: p.ink,
    },
    rowSubtitle: {
      fontSize: 13,
      color: p.inkSoft,
      marginTop: 2,
    },
    rowChevron: {
      fontSize: 26,
      fontWeight: '400',
      color: p.inkSoft,
    },
    segment: {
      flexDirection: 'row',
      backgroundColor: p.primaryLight,
      borderRadius: 12,
      padding: 4,
      gap: 4,
      marginTop: 4,
    },
    segmentOption: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 9,
      alignItems: 'center',
    },
    segmentActive: {
      backgroundColor: p.primary,
    },
    segmentText: {
      fontSize: 14,
      fontWeight: '800',
      color: p.ink,
    },
    segmentTextActive: {
      color: '#fff',
    },
    input: {
      backgroundColor: p.surfaceMuted,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: p.border,
      paddingHorizontal: 14,
      paddingVertical: 11,
      fontSize: 15,
      color: p.ink,
    },
    error: {
      color: '#F87171',
      fontSize: 13,
      fontWeight: '600',
    },
    saved: {
      color: p.green,
      fontSize: 13,
      fontWeight: '800',
    },
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: 'center',
      marginTop: 4,
    },
    primaryBtnText: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '800',
    },
  });
