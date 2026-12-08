import { Ionicons } from '@expo/vector-icons'; 
import { router, useLocalSearchParams } from 'expo-router'; 
import { useEffect, useState } from 'react'; 
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native'; 
import { Button } from '@/components/Button'; 
import { Card } from '@/components/Card'; 
import { ConfirmDialog } from '@/components/ConfirmDialog'; 
import { Notice } from '@/components/Notice'; 
import { Screen } from '@/components/Screen'; 
import { categoryMeta } from '@/constants/categories'; 
import { useFinance } from '@/context/FinanceContext'; 
import { useTheme } from '@/context/ThemeContext'; 
import { formatDate, formatMoney } from '@/lib/format'; 
import { supabase } from '@/lib/supabase'; 
 
export default function TransactionDetailScreen() { 
  const { colors } = useTheme(); 
  const { id } = useLocalSearchParams<{ id: string }>(); 
  const { transactions, deleteTransaction } = useFinance(); 
 
  // Looked up in FinanceContext by the id in the route; not stored again. 
  const transaction = transactions.find((t) => t.id === id); 
 
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null); 
  const [receiptState, setReceiptState] = useState<'none' | 'loading' | 'ready' | 'error'>('none'); 
  const [confirming, setConfirming] = useState(false); 
  const [deleting, setDeleting] = useState(false); 
  const [error, setError] = useState<string | null>(null); 
 
  const receiptPath = transaction?.receipt_path ?? null; 
 
  useEffect(() => { 
    // Check receipt_path for null before asking for a picture link. 
    if (!receiptPath) { 
      setReceiptUrl(null); 
      setReceiptState('none'); 
      return; 
    } 
    let active = true; 
    setReceiptState('loading'); 
    // The bucket is private, so we ask for a link that stops working after 60 seconds. 
    supabase.storage 
      .from('receipts') 
      .createSignedUrl(receiptPath, 60) 
      .then(({ data, error: urlError }) => { 
        if (!active) return; 
        if (urlError || !data) { 
          setReceiptState('error'); 
        } else { 
          setReceiptUrl(data.signedUrl); 
          setReceiptState('ready'); 
        } 
      }) 
      .catch(() => { 
        if (active) setReceiptState('error'); 
      }); 
    return () => { 
      active = false; 
    }; 
  }, [receiptPath]); 
 
  async function onDelete() { 
    if (!transaction) return; 
    setDeleting(true); 
    setError(null); 
    try { 
      await deleteTransaction(transaction); 
      setConfirming(false); 
      router.back(); 
    } catch (e) { 
      setConfirming(false); 
      setDeleting(false); 
      setError(e instanceof Error ? e.message : 'Could not delete the transaction.'); 
    } 
  } 
 
  if (!transaction) { 
    return ( 
      <Screen title="Transaction" left="back"> 
        <View style={styles.missing}> 
          <Text style={[styles.missingTitle, { color: colors.text }]}>Transaction not found</Text> 
          <Text style={{ color: colors.textSecondary, textAlign: 'center', marginBottom: 16 }}> 
            It may have been deleted. Go back to see your list. 
          </Text> 
          <Button title="Go back" onPress={() => router.back()} /> 
        </View> 
      </Screen> 
    ); 
  } 
 
  const meta = categoryMeta(transaction.category); 
  const isIncome = transaction.type === 'income'; 
 
  return ( 
    <Screen title="Transaction Detail" left="back"> 
      <ScrollView contentContainerStyle={styles.content}> 
        {error ? <Notice kind="error" message={error} /> : null} 
 
        <Card style={styles.amountCard}> 
          <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}> 
            {isIncome ? '+' : '-'} 
            {formatMoney(transaction.amount)} 
          </Text> 
          <Text style={{ color: colors.textSecondary }}>{isIncome ? 'Income' : 'Expense'}</Text> 
        </Card> 
 
        <Card> 
          <Row label="Category"> 
            <View style={styles.categoryValue}> 
              <View style={[styles.dot, { backgroundColor: meta.color }]} /> 
              <Text style={[styles.value, { color: colors.text }]}>{transaction.category}</Text> 
            </View> 
          </Row> 
          <Row label="Note"> 
            <Text style={[styles.value, { color: colors.text }]}>{transaction.note || 'None'}</Text> 
          </Row> 
          <Row label="Date" last> 
            <Text style={[styles.value, { color: colors.text }]}>{formatDate(transaction.occurred_on)}</Text> 
          </Row> 
        </Card> 
 
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Receipt</Text> 
        <Card> 
          {receiptState === 'ready' && receiptUrl ? ( 
            <Image source={{ uri: receiptUrl }} style={styles.receipt} resizeMode="cover" accessibilityLabel="Receipt photo" /> 
          ) : receiptState === 'loading' ? ( 
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 40 }} /> 
          ) : receiptState === 'error' ? ( 
            <Text style={{ color: colors.expense }}>The receipt photo could not be loaded.</Text> 
          ) : ( 
            <View style={[styles.noReceipt, { borderColor: colors.border }]}> 
              <Ionicons name="receipt-outline" size={28} color={colors.textSecondary} /> 
              <Text style={{ color: colors.textSecondary }}>No receipt attached</Text> 
            </View> 
          )} 
        </Card> 
 
        <Button title="Delete Transaction" variant="danger" onPress={() => setConfirming(true)} /> 
      </ScrollView> 
 
      <ConfirmDialog 
        visible={confirming} 
        title="Delete this transaction?" 
        message={`This will permanently remove ${transaction.note || transaction.category} (${formatMoney(transaction.amount)})${receiptPath ? ' and its receipt' : ''}. This can't be undone.`} 
        confirmLabel="Delete" 
        busy={deleting} 
        onConfirm={onDelete} 
        onCancel={() => setConfirming(false)} 
      /> 
    </Screen> 
  ); 
} 
 
function Row({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) { 
  const { colors } = useTheme(); 
  return ( 
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}> 
      <Text style={{ color: colors.textSecondary, fontSize: 15 }}>{label}</Text> 
      {children} 
    </View> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { padding: 20, paddingBottom: 40 }, 
  amountCard: { alignItems: 'center', paddingVertical: 24 }, 
  amount: { fontSize: 36, fontWeight: '800' }, 
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52 }, 
  categoryValue: { flexDirection: 'row', alignItems: 'center', gap: 8 }, 
  dot: { width: 10, height: 10, borderRadius: 5 }, 
  value: { fontSize: 16, fontWeight: '600' }, 
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 8, marginTop: 4 }, 
  receipt: { width: '100%', aspectRatio: 0.75, borderRadius: 10 }, 
  noReceipt: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingVertical: 32, gap: 6 }, 
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }, 
  missingTitle: { fontSize: 20, fontWeight: '700', marginBottom: 6 }, 
}); 
