import { Image, StyleSheet, View } from 'react-native';

/**
 * The Kasi Market logo mark — the geometric "KM" monogram (Option C) in its
 * dark badge: a rounded near-black square with the violet KM strokes. This is
 * the exact same artwork as the phone's app icon, so the brand stays consistent
 * everywhere it appears (headers, splash/account screen, empty states, …).
 *
 * The mark itself is a bundled PNG, so no extra drawing libraries are needed.
 */
type Props = {
  /** Width & height of the badge in px. Defaults to 44. */
  size?: number;
  /** Badge background. Defaults to the icon's near-black purple. */
  badgeColor?: string;
  /**
   * Show just the KM strokes with no badge behind them. Use `tone="white"` for
   * the plain-white mark that sits nicely on a purple/coloured surface.
   */
  bare?: boolean;
  /** Which artwork to use: the violet gradient (default) or flat white. */
  tone?: 'violet' | 'white';
};

const ART = {
  violet: require('../../assets/images/km-mark.png'),
  white: require('../../assets/images/km-mark-white.png'),
};

export function BrandMark({
  size = 44,
  badgeColor = '#120A24',
  bare = false,
  tone = 'violet',
}: Props) {
  const radius = Math.round(size * 0.24);
  // The mark fills ~64% of the badge, leaving a comfortable margin like the icon.
  const markSize = Math.round(size * (bare ? 1 : 0.64));

  const mark = (
    <Image
      source={ART[tone]}
      style={{ width: markSize, height: markSize }}
      resizeMode="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Kasi Market"
    />
  );

  if (bare) return mark;

  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: radius, backgroundColor: badgeColor },
      ]}>
      {mark}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
