/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  // Kasi Market runs a single, premium dark identity — black & purple —
  // so these dark tokens double as the app's default look on every device.
  dark: {
    text: '#F4F1FB',
    background: '#0B0713',
    backgroundElement: '#17102A',
    backgroundSelected: '#241A3D',
    textSecondary: '#A99FC0',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Kasi Market brand palette — the colors that make the app feel like KM.
 * A premium black-and-purple identity: deep, near-black surfaces with a
 * vivid violet that carries energy, hustle and a high-end, night-market feel.
 */
export const Brand = {
  primary: '#B96BFF', // bright vivid violet — buttons, prices, accents
  primaryDark: '#7C3AED', // brighter royal purple — headers & hero surfaces
  primaryLight: '#32245A', // soft purple tint for fills on dark
  green: '#22C55E', // success / WhatsApp / money
  greenDark: '#16A34A',
  ink: '#F4F1FB', // near-white text (a whisper of lavender)
  inkSoft: '#A99FC0', // muted lavender-grey secondary text
  surface: '#17102A', // cards & panels — lifted above the background
  surfaceMuted: '#0B0713', // app background — the deepest black-purple
  border: '#2C2247', // subtle purple hairline borders
  star: '#FBBF24', // warm gold for ratings
  glow: '#B96BFF', // shadow/glow accent
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
