import { StyleSheet, Text, View } from 'react-native';

/**
 * The Kasi Exchange wordmark, written *vertically*: "KASI" and "EXCHANGE" sit as
 * two side-by-side columns, each letter stacked top-to-bottom. A compact,
 * boutique brand lockup that reads clearly while staying on-brand.
 *
 * Colours are props so the same mark works on the purple header (white + soft
 * violet) and the near-black account screen (near-white + vivid violet).
 */
type Props = {
  /** Letter size in px. The mark's height ≈ 6 × this (MARKET is the tallest column). */
  size?: number;
  /** Colour of the "KASI" column. */
  colorA?: string;
  /** Colour of the "EXCHANGE" column. */
  colorB?: string;
  /** Horizontal space between the two columns. */
  gap?: number;
  /** Draw a vertical line down the right edge of each word column. */
  sideRule?: boolean;
  /** Colour of that vertical line (defaults to black). */
  ruleColor?: string;
};

const WORD_A = ['K', 'A', 'S', 'I'];
const WORD_B = ['E', 'X', 'C', 'H', 'A', 'N', 'G', 'E'];

export function BrandWordmark({
  size = 20,
  colorA = '#FFFFFF',
  colorB = '#E9D5FF',
  gap = 10,
  sideRule = false,
  ruleColor = '#000000',
}: Props) {
  // Snug line height so the stacked letters read as one solid column.
  const lineHeight = Math.round(size * 1.04);

  // The vertical line sits just to the right of each column, matching its height.
  const ruleStyle = sideRule
    ? {
        borderRightWidth: Math.max(2, Math.round(size * 0.12)),
        borderRightColor: ruleColor,
        paddingRight: Math.max(3, Math.round(size * 0.22)),
      }
    : undefined;

  const column = (letters: string[], color: string, key: string) => (
    <View style={ruleStyle}>
      {letters.map((ch, i) => (
        <Text
          key={`${key}${i}`}
          style={[styles.letter, { fontSize: size, lineHeight, color }]}>
          {ch}
        </Text>
      ))}
    </View>
  );

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel="Kasi Exchange"
      style={[styles.row, { gap }]}>
      {column(WORD_A, colorA, 'a')}
      {column(WORD_B, colorB, 'b')}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  letter: {
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
});
