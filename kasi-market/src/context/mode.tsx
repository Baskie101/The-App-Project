/**
 * 🔀 View mode — "am I shopping, or am I selling?"
 *
 * A person can flip between **buyer mode** (browse & buy — the main dashboard)
 * and **seller mode** (their own selling dashboard) with the toggle in the header.
 * We remember the choice on the phone so the app reopens where they left off.
 *
 * This is separate from the account's role in `auth` on purpose: even a seller
 * spends most of their time buying, so anyone can flip the view at will.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ViewMode = 'buyer' | 'seller';

type ModeContextValue = {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
  toggle: () => void;
};

const MODE_KEY = 'km_view_mode_v1';

const ModeContext = createContext<ModeContextValue | null>(null);

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ViewMode>('buyer');

  // Remember the last mode this phone used.
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(MODE_KEY);
        if (saved === 'buyer' || saved === 'seller') setModeState(saved);
      } catch {
        // ignore — default to buyer
      }
    })();
  }, []);

  const setMode = (next: ViewMode) => {
    setModeState(next);
    AsyncStorage.setItem(MODE_KEY, next).catch(() => {});
  };

  const value = useMemo<ModeContextValue>(
    () => ({
      mode,
      setMode,
      toggle: () => setMode(mode === 'buyer' ? 'seller' : 'buyer'),
    }),
    [mode],
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

/** Read or change the buyer/seller view from any screen. */
export function useMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) {
    throw new Error('useMode must be used inside a <ModeProvider>');
  }
  return ctx;
}
