import { decode } from 'base64-arraybuffer'; 
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'; 
import type { ReactNode } from 'react'; 
import { monthKeyOf, todayISO } from '@/lib/format'; 
import { sortTransactions } from '@/lib/finance'; 
import { supabase } from '@/lib/supabase'; 
import type { Budget } from '@/types/budget'; 
import type { NewTransaction, Transaction } from '@/types/transaction'; 
import { useAuth } from './AuthContext'; 
 
export type ReceiptPhoto = { uri: string; base64: string }; 
export type ReceiptResult = 'none' | 'uploaded' | 'failed'; 
 
type FinanceContextValue = { 
  transactions: Transaction[]; 
  budgets: Budget[]; 
  /** "YYYY-MM", shared by Dashboard, Transactions and Budgets */ 
  selectedMonth: string; 
  setSelectedMonth: (month: string) => void; 
  loading: boolean; 
  error: string | null; 
  refresh: () => Promise<void>; 
  addTransaction: (input: NewTransaction, photo: ReceiptPhoto | null) => Promise<ReceiptResult>; 
  deleteTransaction: (transaction: Transaction) => Promise<void>; 
  saveBudget: (category: string, limit: number) => Promise<void>; 
}; 
 
const FinanceContext = createContext<FinanceContextValue | null>(null); 
 
function toTransaction(row: Record<string, unknown>): Transaction { 
  return { ...(row as unknown as Transaction), amount: Number(row.amount) }; 
} 
 
function toBudget(row: Record<string, unknown>): Budget { 
  return { ...(row as unknown as Budget), monthly_limit: Number(row.monthly_limit) }; 
} 
 
export function FinanceProvider({ children }: { children: ReactNode }) { 
  const { session } = useAuth(); 
  const userId = session?.user.id ?? null; 
 
  const [transactions, setTransactions] = useState<Transaction[]>([]); 
  const [budgets, setBudgets] = useState<Budget[]>([]); 
  const [selectedMonth, setSelectedMonth] = useState(() => monthKeyOf(todayISO())); 
  const [loading, setLoading] = useState(false); 
  const [error, setError] = useState<string | null>(null); 
 
  const refresh = useCallback(async () => { 
    if (!userId) return; 
    setLoading(true); 
    setError(null); 
    try { 
      // No user filter here on purpose: Row Level Security in Supabase returns 
      // only the signed-in user's rows. 
      const [t, b] = await Promise.all([ 
        supabase 
          .from('transactions') 
          .select('*') 
          .order('occurred_on', { ascending: false }) 
          .order('created_at', { ascending: false }), 
        supabase.from('budgets').select('*'), 
      ]); 
      if (t.error) throw new Error(t.error.message); 
      if (b.error) throw new Error(b.error.message); 
      setTransactions((t.data ?? []).map(toTransaction)); 
      setBudgets((b.data ?? []).map(toBudget)); 
    } catch (e) { 
      setError(e instanceof Error ? e.message : 'Could not load your data.'); 
    } finally { 
      setLoading(false); 
    } 
  }, [userId]); 
 
  // Load when someone signs in; clear everything when they sign out. 
  useEffect(() => { 
    if (!userId) { 
      setTransactions([]); 
      setBudgets([]); 
      setError(null); 
      return; 
    } 
    void refresh(); 
  }, [userId, refresh]); 
 
  const addTransaction = useCallback( 
    async (input: NewTransaction, photo: ReceiptPhoto | null): Promise<ReceiptResult> => { 
      if (!userId) throw new Error('You are signed out. Sign in and try again.'); 
 
      // Save the transaction first, so nothing is lost if the photo upload fails. 
      const inserted = await supabase.from('transactions').insert(input).select().single(); 
      if (inserted.error) throw new Error(inserted.error.message); 
      let row = toTransaction(inserted.data); 
      let receipt: ReceiptResult = 'none'; 
 
      if (photo) { 
        try { 
          const path = `${userId}/${row.id}.jpg`; 
          const upload = await supabase.storage 
            .from('receipts') 
            .upload(path, decode(photo.base64), { contentType: 'image/jpeg', upsert: true }); 
          if (upload.error) throw upload.error; 
          const updated = await supabase 
            .from('transactions') 
            .update({ receipt_path: path }) 
            .eq('id', row.id) 
            .select() 
            .single(); 
          if (updated.error) throw updated.error; 
          row = toTransaction(updated.data); 
          receipt = 'uploaded'; 
        } catch { 
          receipt = 'failed'; // the transaction itself is already saved 
        } 
      } 
 
      setTransactions((prev) => sortTransactions([row, ...prev])); 
      return receipt; 
    }, 
    [userId], 
  ); 
 
  const deleteTransaction = useCallback(async (transaction: Transaction) => { 
    if (transaction.receipt_path) { 
      await supabase.storage.from('receipts').remove([transaction.receipt_path]); 
    } 
    const { error: deleteError } = await supabase 
      .from('transactions') 
      .delete() 
      .eq('id', transaction.id); 
    if (deleteError) throw new Error(deleteError.message); 
    setTransactions((prev) => prev.filter((t) => t.id !== transaction.id)); 
  }, []); 
 
  const saveBudget = useCallback( 
    async (category: string, limit: number) => { 
      if (!userId) throw new Error('You are signed out. Sign in and try again.'); 
      const { data, error: saveError } = await supabase 
        .from('budgets') 
        .upsert( 
          { user_id: userId, category, monthly_limit: limit }, 
          { onConflict: 'user_id,category' }, 
        ) 
        .select() 
        .single(); 
      if (saveError) throw new Error(saveError.message); 
      const saved = toBudget(data); 
      setBudgets((prev) => [...prev.filter((b) => b.category !== category), saved]); 
    }, 
    [userId], 
  ); 
 
  const value = useMemo( 
    () => ({ 
      transactions, 
      budgets, 
      selectedMonth, 
      setSelectedMonth, 
      loading, 
      error, 
      refresh, 
      addTransaction, 
      deleteTransaction, 
      saveBudget, 
    }), 
    [ 
      transactions, 
      budgets, 
      selectedMonth, 
      loading, 
      error, 
      refresh, 
      addTransaction, 
      deleteTransaction, 
      saveBudget, 
    ], 
  ); 
 
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>; 
} 
 
export function useFinance(): FinanceContextValue { 
  const ctx = useContext(FinanceContext); 
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider'); 
  return ctx; 
} 
