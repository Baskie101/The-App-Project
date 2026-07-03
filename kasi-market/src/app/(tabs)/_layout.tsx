import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useAuth } from '@/context/auth';

export default function TabsLayout() {
  const { user, loading } = useAuth();

  // First-run gate: nobody logged in yet → send them to the login screen.
  if (loading) return null; // splash overlay is showing
  if (!user) return <Redirect href="/login" />;

  return <AppTabs />;
}
