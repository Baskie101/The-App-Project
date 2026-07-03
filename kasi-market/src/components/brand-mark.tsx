import { StyleSheet, Text, View } from 'react-native';

/**
 * The Kasi Market logo mark — the "KM" monogram in its dark badge (Option B):
 * a rounded near-black square with the vivid violet letters. This matches the
 * app icon on the phone home screen, so the brand feels consistent everywhere.
 *
 * Pure React Native (no extra libraries) so it drops in anywhere — headers,
 * the splash/account screen, empty states, etc.
 */
type Props = {
  /** Width & height of the badge in px. Defaults to 44. */
  size?: number;
  /** Badge background. Defaults to the icon's near-black purple. */
  badgeColor?: string;
  /** Letter colour. Defaults to the brand's vivid violet. */
  letterColor?: string;
  /**
   * Draw only the "KM" letters with no badge behind them — handy on top of a
   * surface that already has the right background.
   */
  bare?: boolean;
};

export function BrandMark({
  size = 44,
  badgeColor = '#120A24',
  letterColor = '#B96BFF',
  bare = false,
}: Props) {
  // The letters fill most of the badge; corner radius scales with the size so
  // it keeps the same friendly-square look at any dimension.
  const radius = Math.round(size * 0.24);
  const fontSize = Math.round(size * 0.46);

  const letters = (
    <Text
      allowFontScaling={false}
      style={[styles.letters, { fontSize, color: letterColor }]}>
      KM
    </Text>
  );

  if (bare) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel="Kasi Market">
        {letters}
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Kasi Market"
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: radius, backgroundColor: badgeColor },
      ]}>
      {letters}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  letters: {
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
