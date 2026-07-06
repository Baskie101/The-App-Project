/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  // Kasi Exchange has one identity — a premium black-and-purple look — so we
  // always return the dark palette rather than following the device setting.
  useColorScheme();
  return Colors.dark;
}
