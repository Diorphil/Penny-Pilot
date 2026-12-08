import { useMemo, useState } from 'react'; 
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'; 
import { Card } from '@/components/Card'; 
import { Fab } from '@/components/Fab'; 
import { MonthSelector } from '@/components/MonthSelector'; 
import { Notice } from '@/components/Notice'; 
import { Screen } from '@/components/Screen'; 
import { Segmented } from '@/components/Segmented'; 
import { TransactionRow } from '@/components/TransactionRow'; 
import { useFinance } from '@/context/FinanceContext'; 
import { useTheme } from '@/context/ThemeContext'; 
import { inMonth } from '@/lib/finance'; 
import { formatMonth } from '@/lib/format'; 
 
type Filter = 'all' | 'income' | 'expense'; 
 
export default function TransactionsScreen() { 
  const { colors } = useTheme(); 
  const { transactions, selectedMonth, loading, error, refresh } = useFinance(); 
  // The filter only matters on this screen, so it stays local. 
  const [filter, setFilter] = useState<Filter>('all'); 
 
  const visible = useMemo(() => { 
    const month = inMonth(transactions, selectedMonth); 
    return filter === 'all' ? month : month.filter((t) => t.type === filter); 
  }, [transactions, selectedMonth, filter]); 
 
  return ( 
    <Screen title="Transactions"> 
      <FlatList 
        data={visible} 
        keyExtractor={(t) => t.id} 
        contentContainerStyle={styles.content} 
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} />} 
        ListHeaderComponent={ 
          <View> 
            <MonthSelector /> 
            <Segmented 
              options={[ 
                { value: 'all', label: 'All' }, 
                { value: 'income', label: 'Income' }, 
                { value: 'expense', label: 'Expense' }, 
              ]} 
              value={filter} 
              onChange={setFilter} 
            /> 
            {error ? <Notice kind="error" message={`Could not load your data. ${error}`} /> : null} 
          </View> 
        } 
        renderItem={({ item, index }) => ( 
          <View 
            style={[ 
              styles.rowWrap, 
              { backgroundColor: colors.card, borderColor: colors.border }, 
              index === 0 && styles.first, 
              index === visible.length - 1 && styles.last, 
            ]} 
          > 
            <TransactionRow transaction={item} /> 
          </View> 
        )} 
        ListEmptyComponent={ 
          loading ? undefined : ( 
            <Card style={styles.empty}> 
              <Text style={[styles.emptyTitle, { color: colors.text }]}> 
                {filter === 'all' ? 'No transactions this month' : `No ${filter} this month`} 
              </Text> 
              <Text style={{ color: colors.textSecondary, textAlign: 'center' }}> 
                Try another month, or tap + to add a transaction for {formatMonth(selectedMonth)}. 
              </Text> 
            </Card> 
          ) 
        } 
      /> 
      <Fab /> 
    </Screen> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { padding: 20, paddingBottom: 100 }, 
  rowWrap: { paddingHorizontal: 14, borderLeftWidth: 1, borderRightWidth: 1 }, 
  first: { borderTopWidth: 1, borderTopLeftRadius: 14, borderTopRightRadius: 14 }, 
  last: { borderBottomWidth: 1, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }, 
  empty: { alignItems: 'center', paddingVertical: 32, gap: 6 }, 
  emptyTitle: { fontSize: 18, fontWeight: '700' }, 
}); 
