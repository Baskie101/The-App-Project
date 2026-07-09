import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider as NavThemeProvider,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { TradeLockOverlay } from '@/components/trade-lock-overlay';
import { AuthProvider } from '@/context/auth';
import { CartProvider } from '@/context/cart';
import { CurrencyProvider } from '@/context/currency';
import { DeliveryJobsProvider } from '@/context/delivery-jobs';
import { GroupBuysProvider } from '@/context/group-buys';
import { ListingsProvider } from '@/context/listings';
import { ModeProvider } from '@/context/mode';
import { SwapsProvider } from '@/context/swaps';
import { ThemeProvider, usePalette, useThemeMode } from '@/context/theme';
import { TransactionsProvider } from '@/context/transactions';

/**
 * The navigation shell. It lives INSIDE the ThemeProvider so it can read the
 * active palette and re-colour the navigation chrome (screen backgrounds,
 * headers, status bar) the instant the shopper flips dark ⇄ light.
 */
function RootNavigator() {
  const p = usePalette();
  const { mode } = useThemeMode();

  const navTheme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: p.surfaceMuted,
      card: p.primaryDark,
      border: p.border,
      primary: p.primary,
      text: p.ink,
    },
  };

  return (
    <NavThemeProvider value={navTheme}>
      {/* Light icons on the dark look, dark icons on the light look. */}
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          // Headers stay brand-purple in both looks, so white text always reads.
          headerStyle: { backgroundColor: p.primaryDark },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '800' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: p.surfaceMuted },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="login"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen name="seller" options={{ headerShown: false }} />
        <Stack.Screen name="listing/[id]" options={{ title: 'Listing' }} />
        <Stack.Screen name="deal/[id]" options={{ title: 'Make a deal' }} />
        <Stack.Screen
          name="sell"
          options={{ title: 'Sell on Kasi Exchange', presentation: 'modal' }}
        />
        <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="transactions" options={{ title: 'Trade History' }} />
        <Stack.Screen name="transaction/[id]" options={{ title: 'Trade Record' }} />
        <Stack.Screen name="about" options={{ title: 'About Us' }} />
        <Stack.Screen name="edit-profile" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="group-buys" options={{ title: 'Group Buys' }} />
        <Stack.Screen name="group-buy/[id]" options={{ title: 'Group Buy' }} />
        <Stack.Screen name="delivery" options={{ title: 'Delivery Jobs' }} />
        <Stack.Screen name="delivery/[id]" options={{ title: 'Delivery Job' }} />
        <Stack.Screen
          name="delivery-request"
          options={{ title: 'Request a delivery', presentation: 'modal' }}
        />
        <Stack.Screen name="swaps" options={{ title: 'Swap & Barter' }} />
        <Stack.Screen name="swap/[id]" options={{ title: 'Swap' }} />
        <Stack.Screen
          name="account"
          options={{ title: 'Account', presentation: 'modal' }}
        />
      </Stack>

      {/* Safety gate: blocks the whole app while a trade needs your signature. */}
      <TradeLockOverlay />
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ModeProvider>
          <CurrencyProvider>
            <ListingsProvider>
              <GroupBuysProvider>
                <DeliveryJobsProvider>
                  <SwapsProvider>
                    <CartProvider>
                      <TransactionsProvider>
                        <AnimatedSplashOverlay />
                        <RootNavigator />
                      </TransactionsProvider>
                    </CartProvider>
                  </SwapsProvider>
                </DeliveryJobsProvider>
              </GroupBuysProvider>
            </ListingsProvider>
          </CurrencyProvider>
        </ModeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
