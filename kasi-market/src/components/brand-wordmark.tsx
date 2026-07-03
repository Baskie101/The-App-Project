import { StyleSheet, Text, View } from 'react-native';

/**
 * The Kasi Market wordmark, written *vertically*: "KASI" and "MARKET" sit as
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
  /** Colour of the "MARKET" column. */
  colorB?: string;
  /** Horizontal space between the two columns. */
  gap?: number;
};

const WORD_A = ['K', 'A', 'S', 'I'];
const WORD_B = ['M', 'A', 'R', 'K', 'E', 'T'];

export function BrandWordmark({
  size = 20,
  colorA = '#FFFFFF',
  colorB = '#E9D5FF',
  gap = 10,
}: Props) {
  // Snug line height so the stacked letters read as one solid column.
  const lineHeight = Math.round(size * 1.04);

  const column = (letters: string[], color: string, key: string) => (
    <View>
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
      accessibilityLabel="Kasi Market"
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
