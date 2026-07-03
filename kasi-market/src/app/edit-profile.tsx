/**
 * ✏️ Edit profile — the dedicated screen for changing your account details.
 *
 * Opened from Settings → "Edit profile". Right now it edits your name and
 * email (saved on this phone via `useAuth().updateProfile`). It's built so we
 * can grow it later — profile photo, phone, bio — without moving anything.
 */

import { Image } from 'expo-image';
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

import { type Palette } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { usePalette } from '@/context/theme';

export default function EditProfileScreen() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [status, setStatus] = useState<'idle' | 'saving'>('idle');
  const [error, setError] = useState('');

  // Not logged in — nothing to edit.
  if (!user) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Log in to edit your profile.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          onPress={() => router.replace('/account')}>
          <Text style={styles.primaryBtnText}>Go to login</Text>
        </Pressable>
      </View>
    );
  }

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const pickPhoto = async () => {
    try {
      // Loaded only when tapped, so the screen still opens fine on older test
      // builds that don't include the photo picker yet.
      const ImagePicker = await import('expo-image-picker');

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError('Please allow photo access to choose a picture.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!result.canceled && result.assets[0]) {
        setAvatar(result.assets[0].uri);
        setError('');
      }
    } catch {
      setError(
        'The photo picker isn’t in this test app yet — it’ll work after the next build.',
      );
    }
  };

  const save = async () => {
    setStatus('saving');
    setError('');
    // Send '' when the photo was removed so it clears; the URI otherwise.
    const res = await updateProfile({ name, email, avatar: avatar ?? '' });
    if (res.ok) {
      router.back();
    } else {
      setStatus('idle');
      setError(res.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        {/* Avatar + role badge */}
        <View style={styles.avatarWrap}>
          <Pressable onPress={pickPhoto} style={styles.avatar}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <Text style={styles.avatarText}>{initials || '🙂'}</Text>
            )}
            {/* Little camera badge to hint it's tappable. */}
            <View style={styles.cameraBadge}>
              <Text style={styles.cameraIcon}>📷</Text>
            </View>
          </Pressable>

          <Pressable onPress={pickPhoto}>
            <Text style={styles.changePhoto}>
              {avatar ? 'Change photo' : 'Add a photo'}
            </Text>
          </Pressable>
          {avatar ? (
            <Pressable onPress={() => setAvatar(undefined)}>
              <Text style={styles.removePhoto}>Remove photo</Text>
            </Pressable>
          ) : null}

          <Text style={styles.roleBadge}>
            {user.role === 'seller' ? '🏪 Seller account' : '🛍️ Buyer account'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={p.inkSoft}
            autoCapitalize="words"
          />

          <Text style={styles.cardLabel}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={p.inkSoft}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }]}
          disabled={status === 'saving'}
          onPress={save}>
          <Text style={styles.primaryBtnText}>
            {status === 'saving' ? 'Saving…' : 'Save changes'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    body: {
      padding: 20,
      gap: 14,
    },
    avatarWrap: {
      alignItems: 'center',
      gap: 10,
      marginTop: 8,
      marginBottom: 6,
    },
    avatar: {
      width: 88,
      height: 88,
      borderRadius: 999,
      backgroundColor: p.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontSize: 32,
      fontWeight: '800',
      color: '#fff',
    },
    avatarImage: {
      width: 88,
      height: 88,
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
    changePhoto: {
      fontSize: 14,
      fontWeight: '800',
      color: p.primary,
    },
    removePhoto: {
      fontSize: 13,
      fontWeight: '700',
      color: p.inkSoft,
    },
    roleBadge: {
      fontSize: 13,
      fontWeight: '800',
      color: p.inkSoft,
      marginTop: 2,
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
    primaryBtn: {
      backgroundColor: p.primary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '800',
    },
    cancelBtn: {
      paddingVertical: 12,
      alignItems: 'center',
    },
    cancelBtnText: {
      color: p.inkSoft,
      fontSize: 14,
      fontWeight: '700',
    },
    emptyWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 16,
    },
    emptyText: {
      color: p.inkSoft,
      fontSize: 15,
      fontWeight: '600',
    },
  });
