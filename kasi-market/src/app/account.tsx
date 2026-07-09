import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AuthForm } from '@/components/auth-form';
import { useAuth } from '@/context/auth';
import { usePalette, type Palette } from '@/context/theme';

export default function AccountScreen() {
  const { user, loading, logout } = useAuth();
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={p.primary} />
      </View>
    );
  }

  // ── Logged out: show the shared login / sign-up form. ──────────────────────
  // Opened as a modal, so on success we just close it and return to the app.
  if (!user) {
    return <AuthForm onDone={() => router.back()} />;
  }

  // ── Logged in: a little profile card. ──────────────────────────────────────
  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Pressable
        style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
        onPress={() => {
          router.back();
          router.push('/edit-profile');
        }}>
        {user.avatar ? (
          <Image
            source={{ uri: user.avatar }}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <Text style={styles.avatarText}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        )}
        <View style={styles.cameraBadge}>
          <Text style={styles.cameraIcon}>📷</Text>
        </View>
      </Pressable>
      <Text style={styles.name}>{user.name}</Text>
      <Text style={styles.email}>{user.email}</Text>
      <Pressable
        onPress={() => {
          router.back();
          router.push('/edit-profile');
        }}>
        <Text style={styles.editLink}>Edit profile</Text>
      </Pressable>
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
        onPress={() => {
          router.back();
          router.push('/transactions');
        }}>
        <Text style={styles.outlineBtnText}>🧾  Trade history</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
        onPress={() => {
          router.back();
          router.push('/about');
        }}>
        <Text style={styles.outlineBtnText}>About Kasi Exchange</Text>
      </Pressable>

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

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    body: {
      padding: 24,
      gap: 14,
      alignItems: 'stretch',
    },
    primaryBtn: {
      backgroundColor: p.primary,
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
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 999,
      backgroundColor: p.primary,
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
    avatarImage: {
      width: 84,
      height: 84,
      borderRadius: 999,
    },
    cameraBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 30,
      height: 30,
      borderRadius: 999,
      backgroundColor: p.surface,
      borderWidth: 2,
      borderColor: p.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cameraIcon: {
      fontSize: 13,
    },
    editLink: {
      fontSize: 14,
      fontWeight: '800',
      color: p.primary,
      textAlign: 'center',
      marginTop: 2,
    },
    name: {
      fontSize: 22,
      fontWeight: '800',
      color: p.ink,
      textAlign: 'center',
    },
    email: {
      fontSize: 14,
      color: p.inkSoft,
      textAlign: 'center',
    },
    roleBadge: {
      alignSelf: 'center',
      backgroundColor: p.primaryLight,
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 8,
      marginVertical: 8,
    },
    roleBadgeText: {
      color: p.ink,
      fontWeight: '700',
    },
  });
