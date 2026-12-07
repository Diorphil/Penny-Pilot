import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useFinance } from '@/context/FinanceContext';
import { formatMonth, shiftMonth } from '@/lib/format';

/** "< November 2026 >" - changes the month on Dashboard, Transactions and Budgets together. */
export function MonthSelector() {
  const { colors } = useTheme();
  const { selectedMonth, setSelectedMonth } = useFinance();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        hitSlop={10}
        onPress={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
        style={styles.arrow}
      >
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>
      <Text style={[styles.label, { color: colors.text }]}>{formatMonth(selectedMonth)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        hitSlop={10}
        onPress={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
        style={styles.arrow}
      >
        <Ionicons name="chevron-forward" size={22} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 17, fontWeight: '700' },
});
