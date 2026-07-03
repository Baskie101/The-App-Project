/**
 * 🎨 App theme (dark / light) — shared across every screen.
 *
 * The app ships in its premium dark black-and-purple look, but a shopper can
 * flip to a bright light look from Settings. Their choice is remembered on the
 * phone (AsyncStorage) so it sticks between visits.
 *
 * Any screen reads the active colours with `usePalette()` and builds its styles
 * from that, so switching the mode re-colours the whole app instantly.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Palettes, type Palette, type ThemeMode } from '@/constants/theme';

// Re-export so screens can grab the palette type from the same place as the hook.
export type { Palette, ThemeMode } from '@/constants/theme';

type ThemeContextValue = {
  /** 'dark' (default) or 'light'. */
  mode: ThemeMode;
  /** The active colour set — pass to your styles. */
  palette: Palette;
  /** Switch to a specific mode. */
  setMode: (mode: ThemeMode) => void;
  /** Flip between dark and light. */
  toggle: () => void;
};

const THEME_KEY = 'km_theme_v1';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');

  // Remember the shopper's last choice.
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') setModeState(saved);
      } catch {
        // ignore — just keep the default dark look
      }
    })();
  }, []);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      palette: Palettes[mode],
      setMode,
      toggle: () => setMode(mode === 'dark' ? 'light' : 'dark'),
    }),
    [mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Full theme control (mode + toggle) — used by Settings and the root layout. */
export function useThemeMode() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeMode must be used inside a <ThemeProvider>');
  }
  return ctx;
}

/** Just the active colours — the common case inside screens. */
export function usePalette() {
  return useThemeMode().palette;
}
