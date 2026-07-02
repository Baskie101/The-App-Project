import { DarkTheme, Stack, ThemeProvider } from 'expo-router';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Brand } from '@/constants/theme';
import { AuthProvider } from '@/context/auth';
import { CartProvider } from '@/context/cart';
import { CurrencyProvider } from '@/context/currency';
import { ListingsProvider } from '@/context/listings';

// Kasi Market always wears its black-and-purple identity, so we lock in a
// dark navigation theme (rather than following the phone's light/dark setting)
// and tint the base colours so screen transitions never flash white.
const KasiTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Brand.surfaceMuted,
    card: Brand.primaryDark,
    border: Brand.border,
    primary: Brand.primary,
    text: Brand.ink,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={KasiTheme}>
      <AuthProvider>
      <CurrencyProvider>
      <ListingsProvider>
      <CartProvider>
        <AnimatedSplashOverlay />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Brand.primaryDark },
            headerTintColor: '#ffffff',
            headerTitleStyle: { fontWeight: '800' },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: Brand.surfaceMuted },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="listing/[id]" options={{ title: 'Listing' }} />
          <Stack.Screen
            name="sell"
            options={{ title: 'Sell on Kasi Market', presentation: 'modal' }}
          />
          <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
          <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
          <Stack.Screen
            name="account"
            options={{ title: 'Account', presentation: 'modal' }}
          />
        </Stack>
      </CartProvider>
      </ListingsProvider>
      </CurrencyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
