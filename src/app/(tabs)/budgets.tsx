import { Ionicons } from '@expo/vector-icons'; 
import { zodResolver } from '@hookform/resolvers/zod'; 
import { useMemo, useState } from 'react'; 
import { useForm } from 'react-hook-form'; 
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'; 
import { Button } from '@/components/Button'; 
import { Card } from '@/components/Card'; 
import { MonthSelector } from '@/components/MonthSelector'; 
import { Notice } from '@/components/Notice'; 
import { ProgressBar, progressColor } from '@/components/ProgressBar'; 
import { Screen } from '@/components/Screen'; 
import { TextField } from '@/components/TextField'; 
import { categoryMeta } from '@/constants/categories'; 
import { useFinance } from '@/context/FinanceContext'; 
import { useTheme } from '@/context/ThemeContext'; 
import { budgetRows, budgetSummary, inMonth } from '@/lib/finance'; 
import type { BudgetRow } from '@/lib/finance'; 
import { daysLeftInMonth, formatMoney } from '@/lib/format'; 
import { budgetSchema } from '@/schemas/budgetSchema'; 
import type { BudgetFormValues } from '@/schemas/budgetSchema'; 
 
function statusText(row: BudgetRow): string | null { 
  if (row.limit === null) return null; 
  if (row.percent > 100) return `Over by ${formatMoney(row.spent - row.limit)}`; 
  if (row.percent === 100) return 'Limit reached'; 
  if (row.percent >= 80) return 'Near limit'; 
  return null; 
} 
 
export default function BudgetsScreen() { 
  const { colors } = useTheme(); 
  const { transactions, budgets, selectedMonth, saveBudget, error } = useFinance(); 
  // Which category the Set Budget sheet is open for (only this screen uses it). 
  const [editing, setEditing] = useState<BudgetRow | null>(null); 
  const [saveError, setSaveError] = useState<string | null>(null); 
 
  const rows = useMemo(() => budgetRows(inMonth(transactions, selectedMonth), budgets), [transactions, budgets, selectedMonth]); 
  const summary = useMemo(() => budgetSummary(rows), [rows]); 
  const daysLeft = daysLeftInMonth(selectedMonth); 
 
  const { 
    control, 
    handleSubmit, 
    reset, 
    formState: { isValid, isSubmitting }, 
  } = useForm<BudgetFormValues>({ 
    resolver: zodResolver(budgetSchema), 
    mode: 'onChange', 
    defaultValues: { limit: '' }, 
  }); 
 
  function openSheet(row: BudgetRow) { 
    setSaveError(null); 
    reset({ limit: row.limit !== null ? String(row.limit) : '' }); 
    setEditing(row); 
  } 
 
  const onSave = handleSubmit(async (values) => { 
    if (!editing) return; 
    try { 
      await saveBudget(editing.category, Number(values.limit)); 
      setEditing(null); 
    } catch (e) { 
      setSaveError(e instanceof Error ? e.message : 'Could not save the budget.'); 
    } 
  }); 
 
  return ( 
    <Screen title="Budgets"> 
      <ScrollView contentContainerStyle={styles.content}> 
        <MonthSelector /> 
        {error ? <Notice kind="error" message={`Could not load your data. ${error}`} /> : null} 
 
        <Card> 
          <View style={styles.rowBetween}> 
            <Text style={[styles.cardTitle, { color: colors.text }]}>Total budget</Text> 
            {summary.hasBudgets ? ( 
              <Text style={[styles.percent, { color: progressColor(summary.percent, colors) }]}>{summary.percent}%</Text> 
            ) : null} 
          </View> 
          {summary.hasBudgets ? ( 
            <> 
              <Text style={{ color: colors.text, fontSize: 15 }}> 
                <Text style={styles.bold}>{formatMoney(summary.spent)}</Text> of {formatMoney(summary.limit)} spent 
              </Text> 
              <View style={{ marginVertical: 10 }}> 
                <ProgressBar percent={summary.percent} /> 
              </View> 
              <View style={styles.rowBetween}> 
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}> 
                  {daysLeft !== null ? `${daysLeft} days left` : ' '} 
                </Text> 
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}> 
                  {summary.left >= 0 ? `${formatMoney(summary.left)} left` : `${formatMoney(-summary.left)} over`} 
                </Text> 
              </View> 
            </> 
          ) : ( 
            <Text style={{ color: colors.textSecondary }}>No budgets yet. Tap Set budget on a category below.</Text> 
          )} 
        </Card> 
 
        {rows.map((row) => { 
          const meta = categoryMeta(row.category); 
          const status = statusText(row); 
          return ( 
            <Card key={row.category}> 
              <View style={styles.rowBetween}> 
                <View style={styles.titleRow}> 
                  <View style={[styles.icon, { backgroundColor: meta.color }]}> 
                    <Ionicons name={meta.icon} size={20} color="#FFFFFF" /> 
                  </View> 
                  <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 0 }]}>{row.category}</Text> 
                  {status ? ( 
                    <Text style={[styles.badge, { color: progressColor(row.percent, colors), borderColor: progressColor(row.percent, colors) }]}> 
                      {status} 
                    </Text> 
                  ) : null} 
                </View> 
                <Pressable 
                  accessibilityRole="button" 
                  accessibilityLabel={`${row.limit === null ? 'Set' : 'Edit'} budget for ${row.category}`} 
                  onPress={() => openSheet(row)} 
                  style={[styles.edit, { borderColor: colors.border }]} 
                > 
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{row.limit === null ? 'Set budget' : 'Edit'}</Text> 
                </Pressable> 
              </View> 
              {row.limit !== null ? ( 
                <> 
                  <View style={[styles.rowBetween, { marginTop: 10 }]}> 
                    <Text style={{ color: colors.text }}> 
                      <Text style={styles.bold}>{formatMoney(row.spent)}</Text> of {formatMoney(row.limit)} 
                    </Text> 
                    <Text style={[styles.bold, { color: progressColor(row.percent, colors) }]}>{row.percent}%</Text> 
                  </View> 
                  <View style={{ marginTop: 8 }}> 
                    <ProgressBar percent={row.percent} /> 
                  </View> 
                </> 
              ) : ( 
                <Text style={{ color: colors.textSecondary, marginTop: 8 }}> 
                  No budget set. Spent this month: {formatMoney(row.spent)} 
                </Text> 
              )} 
            </Card> 
          ); 
        })} 
      </ScrollView> 
 
      <Modal visible={editing !== null} transparent animationType="slide" onRequestClose={() => setEditing(null)}> 
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}> 
          <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={() => setEditing(null)} /> 
          <View style={[styles.sheet, { backgroundColor: colors.card }]}> 
            <Text accessibilityRole="header" style={[styles.sheetTitle, { color: colors.text }]}> 
              Set budget: {editing?.category} 
            </Text> 
            {saveError ? <Notice kind="error" message={saveError} /> : null} 
            <TextField control={control} name="limit" label="Monthly limit" placeholder="300" keyboardType="decimal-pad" prefix="$" /> 
            <Text style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 14 }}>This limit applies to every month.</Text> 
            <Button title="Save Budget" onPress={onSave} disabled={!isValid} loading={isSubmitting} /> 
            <Button title="Cancel" variant="text" onPress={() => setEditing(null)} /> 
          </View> 
        </KeyboardAvoidingView> 
      </Modal> 
    </Screen> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { padding: 20, paddingBottom: 40 }, 
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, 
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }, 
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }, 
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6 }, 
  percent: { fontSize: 20, fontWeight: '800' }, 
  bold: { fontWeight: '700' }, 
  badge: { fontSize: 11, fontWeight: '700', borderWidth: 1, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 }, 
  edit: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 }, 
  overlay: { flex: 1 }, 
  sheet: { padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 32 }, 
  sheetTitle: { fontSize: 20, fontWeight: '700', marginBottom: 12 }, 
}); 