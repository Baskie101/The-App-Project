import { Redirect, router } from 'expo-router';

import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthForm } from '@/components/auth-form';
import { useAuth } from '@/context/auth';
import { usePalette } from '@/context/theme';

/**
 * The first-run login gate. If nobody is logged in, the tabs redirect here so a
 * new visitor lands on login / sign-up before entering the app. Once they log in
 * or sign up, we send them into the marketplace.
 */
export default function LoginScreen() {
  const { user, loading } = useAuth();
  const p = usePalette();

  if (loading) return null; // splash overlay is still showing
  if (user) return <Redirect href="/" />; // already logged in → into the app

  return (
    <SafeAreaView
      edges={['top']}
      style={{ flex: 1, backgroundColor: p.surfaceMuted }}>
      <AuthForm onDone={() => router.replace('/')} />
    </SafeAreaView>
  );
}
