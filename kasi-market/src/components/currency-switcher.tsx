/**
 * 💱 The currency switcher — a small button (usually top-right) that lets the
 * shopper pick which currency they want to see prices in.
 *
 * Tapping it first opens a little menu with two choices:
 *   • Change currency   → opens the full list of currencies to pick from
 *   • Reset to default  → jumps straight back to the default currency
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

import {
  CURRENCY_LIST,
  CURRENCIES,
  DEFAULT_CURRENCY,
} from '@/constants/currencies';
import { useCurrency } from '@/context/currency';
import { usePalette, type Palette } from '@/context/theme';

export function CurrencySwitcher() {
  const p = usePalette();
  const styles = useMemo(() => makeStyles(p), [p]);
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);
  // Which screen the sheet is showing: the quick menu, or the full list.
  const [view, setView] = useState<'menu' | 'list'>('menu');

  const current = CURRENCY_LIST.find((c) => c.code === code);
  const defaultCurrency = CURRENCIES[DEFAULT_CURRENCY];
  const isDefault = code === DEFAULT_CURRENCY;

  // Always open onto the little menu first.
  const openSheet = () => {
    setView('menu');
    setOpen(true);
  };
  const closeSheet = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Currency: ${code}. Tap to change.`}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={openSheet}>
        <Text style={styles.buttonFlag}>{current?.flag ?? '💱'}</Text>
        <Text style={styles.buttonCode}>{code}</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={closeSheet}>
        {/* Tap outside the sheet to close it. */}
        <Pressable style={styles.backdrop} onPress={closeSheet}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <SafeAreaView edges={['top']}>

              {view === 'menu' ? (
                /* ── The quick menu: change or reset ────────────────── */
                <>
                  <Text style={styles.sheetTitle}>Currency</Text>
                  <Text style={styles.sheetHint}>
                    You're seeing prices in {current?.name ?? code}.
                  </Text>

                  <Pressable
                    style={({ pressed }) => [
                      styles.menuRow,
                      pressed && { opacity: 0.7 },
                    ]}
                    onPress={() => setView('list')}>
                    <Text style={styles.menuIcon}>💱</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.menuLabel}>Change currency</Text>
                      <Text style={styles.menuMeta}>
                        Pick from every supported currency
                      </Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>

                  <Pressable
                    disabled={isDefault}
                    style={({ pressed }) => [
                      styles.menuRow,
                      pressed && { opacity: 0.7 },
                      isDefault && { opacity: 0.4 },
                    ]}
                    onPress={() => {
                      setCode(DEFAULT_CURRENCY);
                      closeSheet();
                    }}>
                    <Text style={styles.menuIcon}>{defaultCurrency.flag}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.menuLabel}>Reset to default</Text>
                      <Text style={styles.menuMeta}>
                        {isDefault
                          ? `Already ${defaultCurrency.name}`
                          : `Back to ${defaultCurrency.name} (${DEFAULT_CURRENCY})`}
                      </Text>
                    </View>
                  </Pressable>
                </>
              ) : (
                /* ── The full list of currencies ────────────────────── */
                <>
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
                            closeSheet();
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
                </>
              )}

              {/* Grab handle sits at the bottom since the panel drops from the top. */}
              <View style={styles.handle} />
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
    justifyContent: 'flex-start',
  },
  sheet: {
    backgroundColor: p.surface,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingHorizontal: 16,
    paddingBottom: 8,
    maxHeight: '75%',
    borderBottomWidth: 1,
    borderColor: p.border,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 999,
    backgroundColor: p.border,
    marginTop: 12,
  },
  sheetTitle: { fontSize: 18, fontWeight: '900', color: p.ink },
  sheetHint: { fontSize: 13, color: p.inkSoft, marginTop: 2, marginBottom: 8 },

  // The quick menu (Change currency / Reset to default).
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: p.border,
    backgroundColor: p.surface,
  },
  menuIcon: { fontSize: 22 },
  menuLabel: { fontSize: 15, fontWeight: '800', color: p.ink },
  menuMeta: { fontSize: 12, color: p.inkSoft, marginTop: 2 },
  chevron: { fontSize: 22, fontWeight: '900', color: p.inkSoft },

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
