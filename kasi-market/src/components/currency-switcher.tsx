/**
 * 💱 The currency switcher — a small button (usually top-right) that lets the
 * shopper pick which currency they want to see prices in. Tapping it opens a
 * simple list of every supported currency.
 */

import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CURRENCY_LIST } from '@/constants/currencies';
import { useCurrency } from '@/context/currency';
import { usePalette, type Palette } from '@/context/theme';

export function CurrencySwitcher() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);

  const current = CURRENCY_LIST.find((c) => c.code === code);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Currency: ${code}. Tap to change.`}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={() => setOpen(true)}>
        <Text style={styles.buttonFlag}>{current?.flag ?? '💱'}</Text>
        <Text style={styles.buttonCode}>{code}</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}>
        {/* Tap outside the sheet to close it. */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <SafeAreaView edges={['bottom']}>
              <View style={styles.handle} />
              <Text style={styles.sheetTitle}>Show prices in…</Text>
              <Text style={styles.sheetHint}>
                Prices convert to your currency (estimates shown with ≈).
              </Text>

              <ScrollView style={styles.list}>
                {CURRENCY_LIST.map((c) => {
                  const active = c.code === code;
                  return (
                    <Pressable
                      key={c.code}
                      style={({ pressed }) => [
                        styles.row,
                        active && styles.rowActive,
                        pressed && { opacity: 0.7 },
                      ]}
                      onPress={() => {
                        setCode(c.code);
                        setOpen(false);
                      }}>
                      <Text style={styles.rowFlag}>{c.flag}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowName}>{c.name}</Text>
                        <Text style={styles.rowMeta}>
                          {c.code} · {c.symbol}
                        </Text>
                      </View>
                      {active ? <Text style={styles.check}>✓</Text> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </SafeAreaView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const makeStyles = (p: Palette) => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  buttonFlag: { fontSize: 14 },
  buttonCode: { color: '#fff', fontWeight: '800', fontSize: 12 },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: p.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 8,
    maxHeight: '75%',
    borderTopWidth: 1,
    borderColor: p.border,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 999,
    backgroundColor: p.border,
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 18, fontWeight: '900', color: p.ink },
  sheetHint: { fontSize: 13, color: p.inkSoft, marginTop: 2, marginBottom: 8 },
  list: { marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  rowActive: { backgroundColor: p.primaryLight },
  rowFlag: { fontSize: 24 },
  rowName: { fontSize: 15, fontWeight: '700', color: p.ink },
  rowMeta: { fontSize: 12, color: p.inkSoft, marginTop: 1 },
  check: { fontSize: 18, fontWeight: '900', color: p.primary },
});
