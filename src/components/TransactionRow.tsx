import { Ionicons } from '@expo/vector-icons'; 
import { router } from 'expo-router'; 
import { Pressable, StyleSheet, Text, View } from 'react-native'; 
import { categoryMeta } from '@/constants/categories'; 
import { useTheme } from '@/context/ThemeContext'; 
import { formatDate, formatSigned } from '@/lib/format'; 
import type { Transaction } from '@/types/transaction'; 
 
export function TransactionRow({ transaction }: { transaction: Transaction }) { 
  const { colors } = useTheme(); 
  const meta = categoryMeta(transaction.category); 
  const title = transaction.note || transaction.category; 
  const amountColor = transaction.type === 'income' ? colors.income : colors.expense; 
 
  return ( 
    <Pressable 
      accessibilityRole="button" 
      accessibilityLabel={`${title}, ${formatSigned(transaction.amount, transaction.type)}, ${formatDate(transaction.occurred_on)}`} 
      onPress={() => router.push(`/transaction/${transaction.id}`)} 
      style={styles.row} 
    > 
      <View style={[styles.icon, { backgroundColor: meta.color + '26' }]}> 
        <Ionicons name={meta.icon} size={20} color={meta.color} /> 
      </View> 
      <View style={styles.middle}> 
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}> 
          {title} 
        </Text> 
        <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}> 
          {transaction.category} • {formatDate(transaction.occurred_on)} 
        </Text> 
      </View> 
      <Text style={[styles.amount, { color: amountColor }]}> 
        {formatSigned(transaction.amount, transaction.type)} 
      </Text> 
    </Pressable> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, gap: 12, paddingVertical: 8 }, 
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, 
  middle: { flex: 1 }, 
  title: { fontSize: 16, fontWeight: '600' }, 
  sub: { fontSize: 13, marginTop: 2 }, 
  amount: { fontSize: 16, fontWeight: '700' }, 
}); 
