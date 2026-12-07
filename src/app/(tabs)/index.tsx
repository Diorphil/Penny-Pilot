import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { DonutChart } from '@/components/DonutChart';
import { Fab } from '@/components/Fab';
import { MonthSelector } from '@/components/MonthSelector';
import { MonthlyBarChart } from '@/components/MonthlyBarChart';
import { Notice } from '@/components/Notice';
import { ProgressBar, progressColor } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { TransactionRow } from '@/components/TransactionRow';
import { categoryMeta } from '@/constants/categories';
import { useFinance } from '@/context/FinanceContext';
import { useTheme } from '@/context/ThemeContext';
import { budgetRows, budgetSummary, inMonth, lastThreeMonths, spendingByCategory, totals } from '@/lib/finance';
import { daysLeftInMonth, formatCompact, formatMoney } from '@/lib/format';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { transactions, budgets, selectedMonth, loading, error, refresh } = useFinance();

  const data = useMemo(() => {
    const month = inMonth(transactions, selectedMonth);
    const rows = budgetRows(month, budgets);
    return {
      month,
      sums: totals(month),
      categories: spendingByCategory(month),
      months: lastThreeMonths(transactions, selectedMonth),
      budget: budgetSummary(rows),
    };
  }, [transactions, budgets, selectedMonth]);

  const daysLeft = daysLeftInMonth(selectedMonth);
  const isEmpty = data.month.length === 0;

  return (
    <Screen title="Dashboard">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading && transactions.length > 0} onRefresh={refresh} tintColor={colors.primary} />}
      >
        <MonthSelector />

        {error ? <Notice kind="error" message={`Could not load your data. ${error}`} /> : null}
        {loading && transactions.length === 0 ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} /> : null}

        <Card>
          <Text style={{ color: colors.textSecondary }}>Total Balance</Text>
          <Text style={[styles.balance, { color: colors.text }]}>{formatMoney(data.sums.balance)}</Text>
          <View style={[styles.split, { backgroundColor: colors.bg }]}>
            <View style={styles.splitItem}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Income</Text>
              <Text style={[styles.splitValue, { color: colors.income }]}>+{formatMoney(data.sums.income)}</Text>
            </View>
            <View style={styles.splitItem}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Expenses</Text>
              <Text style={[styles.splitValue, { color: colors.expense }]}>-{formatMoney(data.sums.expenses)}</Text>
            </View>
          </View>
        </Card>

        {isEmpty && !loading ? (
          <Card style={styles.empty}>
            <Ionicons name="cash-outline" size={48} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No transactions yet</Text>
            <Text style={{ color: colors.textSecondary }}>Tap + to add your first one</Text>
          </Card>
        ) : null}

        {!isEmpty ? (
          <>
            <Card>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Spending by category</Text>
              {data.categories.length === 0 ? (
                <Text style={{ color: colors.textSecondary }}>No expenses this month.</Text>
              ) : (
                <View style={styles.donutRow}>
                  <DonutChart
                    data={data.categories.map((c) => ({ value: c.total, color: categoryMeta(c.category).color }))}
                    centerTop="Total"
                    centerBottom={formatCompact(data.sums.expenses)}
                  />
                  <View style={styles.legend}>
                    {data.categories.map((c) => (
                      <View key={c.category} style={styles.legendRow}>
                        <View style={[styles.dot, { backgroundColor: categoryMeta(c.category).color }]} />
                        <Text style={[styles.legendName, { color: colors.text }]}>{c.category}</Text>
                        <Text style={{ color: colors.text, fontSize: 13 }}>{formatMoney(c.total)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </Card>

            <Card>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Income vs expenses</Text>
              <MonthlyBarChart months={data.months} highlight={selectedMonth} />
            </Card>

            <Card>
              {data.budget.hasBudgets ? (
                <>
                  <View style={styles.budgetHead}>
                    <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 0 }]}>
                      {data.budget.percent}% of budget used
                    </Text>
                    {data.budget.percent >= 80 ? (
                      <Text style={[styles.badge, { color: colors.warning, borderColor: colors.warning }]}>
                        {data.budget.percent >= 100 ? 'Over budget' : 'Caution'}
                      </Text>
                    ) : null}
                  </View>
                  <View style={{ marginVertical: 10 }}>
                    <ProgressBar percent={data.budget.percent} />
                  </View>
                  <View style={styles.budgetFoot}>
                    <Text style={{ color: progressColor(data.budget.percent, colors), fontSize: 13 }}>
                      {data.budget.left >= 0
                        ? `${formatMoney(data.budget.left)} left of ${formatMoney(data.budget.limit)}`
                        : `${formatMoney(-data.budget.left)} over ${formatMoney(data.budget.limit)}`}
                    </Text>
                    {daysLeft !== null ? (
                      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>{daysLeft} days left</Text>
                    ) : null}
                  </View>
                </>
              ) : (
                <>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>Budget status</Text>
                  <Text style={{ color: colors.textSecondary }}>Set a monthly limit in the Budgets tab to see your progress here.</Text>
                </>
              )}
            </Card>

            <View style={styles.recentHead}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent transactions</Text>
              <Pressable accessibilityRole="button" onPress={() => router.navigate('/transactions')} hitSlop={8}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>See all</Text>
              </Pressable>
            </View>
            <Card>
              {data.month.slice(0, 3).map((t) => (
                <TransactionRow key={t.id} transaction={t} />
              ))}
            </Card>
          </>
        ) : null}
      </ScrollView>
      <Fab />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 100 },
  balance: { fontSize: 34, fontWeight: '800', marginVertical: 4 },
  split: { flexDirection: 'row', borderRadius: 10, padding: 12, marginTop: 8 },
  splitItem: { flex: 1 },
  splitValue: { fontSize: 18, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 6 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginTop: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  legend: { flex: 1, gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendName: { flex: 1, fontSize: 13 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  budgetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { fontSize: 12, fontWeight: '700', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  budgetFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  recentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
});
