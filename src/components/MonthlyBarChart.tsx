import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { formatMonthShort } from '@/lib/format';

type Month = { key: string; income: number; expenses: number };

/** Income (green) and expenses (red) bars for a few months, with a legend. */
export function MonthlyBarChart({ months, highlight }: { months: Month[]; highlight: string }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expenses]));
  const chartHeight = 110;

  return (
    <View>
      <View style={styles.legend}>
        <View style={[styles.dot, { backgroundColor: colors.income }]} />
        <Text style={[styles.legendText, { color: colors.textSecondary }]}>In</Text>
        <View style={[styles.dot, { backgroundColor: colors.expense }]} />
        <Text style={[styles.legendText, { color: colors.textSecondary }]}>Out</Text>
      </View>
      <View style={[styles.chart, { height: chartHeight + 28 }]}>
        {months.map((m) => (
          <View
            key={m.key}
            style={styles.group}
            accessible
            accessibilityLabel={`${formatMonthShort(m.key)}: income ${m.income.toFixed(2)} dollars, expenses ${m.expenses.toFixed(2)} dollars`}
          >
            <View style={[styles.bars, { height: chartHeight }]}>
              <View
                style={[styles.bar, { height: Math.max(3, (m.income / max) * chartHeight), backgroundColor: colors.income }]}
              />
              <View
                style={[styles.bar, { height: Math.max(3, (m.expenses / max) * chartHeight), backgroundColor: colors.expense }]}
              />
            </View>
            <Text
              style={[
                styles.label,
                { color: m.key === highlight ? colors.text : colors.textSecondary },
                m.key === highlight && styles.labelStrong,
              ]}
            >
              {formatMonthShort(m.key)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, marginRight: 8 },
  chart: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' },
  group: { alignItems: 'center', flex: 1 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bar: { width: 16, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  label: { fontSize: 13, marginTop: 6 },
  labelStrong: { fontWeight: '700' },
});
