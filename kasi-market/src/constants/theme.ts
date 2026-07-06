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
  // Kasi Exchange runs a single, premium dark identity — black & purple —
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
 * Kasi Exchange brand palette — the colors that make the app feel like KE.
 * A premium black-and-purple identity: deep, near-black surfaces with a
 * vivid violet that carries energy, hustle and a high-end, night-market feel.
 */
/**
 * A palette is the full set of brand colours for one look. Both the dark and
 * light palettes share the exact same keys, so any screen can swap between them
 * just by reading `usePalette()` instead of a fixed object.
 */
export type Palette = {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  green: string;
  greenDark: string;
  ink: string;
  inkSoft: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  star: string;
  glow: string;
};

/** The original premium black-and-purple look — the app's default. */
export const BrandDark: Palette = {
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
};

/**
 * The light look — clean lavender-white surfaces with the same royal-purple
 * brand accent, so it still feels like Kasi Exchange, just bright. Headers stay
 * purple on purpose to keep the brand pop against the light body.
 */
export const BrandLight: Palette = {
  primary: '#7C3AED', // royal purple — buttons, prices, accents on light
  primaryDark: '#7C3AED', // headers & hero surfaces stay brand purple
  primaryLight: '#EDE6FF', // soft purple tint for fills on light
  green: '#16A34A', // slightly deeper green for contrast on white
  greenDark: '#15803D',
  ink: '#1A1330', // near-black purple text
  inkSoft: '#6B6480', // muted grey-purple secondary text
  surface: '#FFFFFF', // cards & panels — clean white
  surfaceMuted: '#F5F3FB', // app background — soft lavender-white
  border: '#E7E2F2', // light hairline borders
  star: '#F59E0B', // warm amber for ratings
  glow: '#B96BFF', // shadow/glow accent
};

/** Legacy alias — the dark palette. Prefer `usePalette()` in screens. */
export const Brand = BrandDark;

/** Look up a palette by mode. */
export const Palettes = { dark: BrandDark, light: BrandLight } as const;
export type ThemeMode = keyof typeof Palettes;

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
