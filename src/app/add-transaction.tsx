import { zodResolver } from '@hookform/resolvers/zod'; 
import { router } from 'expo-router'; 
import { useEffect, useState } from 'react'; 
import { Controller, useForm } from 'react-hook-form'; 
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { Button } from '@/components/Button'; 
import { Notice } from '@/components/Notice'; 
import { ReceiptPicker } from '@/components/ReceiptPicker'; 
import { Screen } from '@/components/Screen'; 
import { SelectField } from '@/components/SelectField'; 
import { Segmented } from '@/components/Segmented'; 
import { TextField } from '@/components/TextField'; 
import { categoriesFor } from '@/constants/categories'; 
import { useFinance } from '@/context/FinanceContext'; 
import type { ReceiptPhoto } from '@/context/FinanceContext'; 
import { useTheme } from '@/context/ThemeContext'; 
import { todayISO } from '@/lib/format'; 
import { transactionSchema } from '@/schemas/transactionSchema'; 
import type { TransactionFormValues } from '@/schemas/transactionSchema'; 
 
export default function AddTransactionScreen() { 
  const { colors } = useTheme(); 
  const insets = useSafeAreaInsets(); 
  const { addTransaction } = useFinance(); 
 
  // The receipt photo only matters on this screen until Save, so it stays local. 
  const [photo, setPhoto] = useState<ReceiptPhoto | null>(null); 
  const [submitError, setSubmitError] = useState<string | null>(null); 
 
  const { 
    control, 
    handleSubmit, 
    watch, 
    setValue, 
    formState: { isValid, isSubmitting }, 
  } = useForm<TransactionFormValues>({ 
    resolver: zodResolver(transactionSchema), 
    mode: 'onChange', 
    defaultValues: { type: 'expense', amount: '', category: '', occurredOn: todayISO(), note: '' }, 
  }); 
 
  const type = watch('type'); 
  const category = watch('category'); 
 
  // If the user switches between Expense and Income, clear a category that does not belong. 
  useEffect(() => { 
    if (category && !categoriesFor(type).includes(category)) { 
      setValue('category', '', { shouldValidate: true }); 
    } 
  }, [type, category, setValue]); 
 
  const onSubmit = handleSubmit(async (values) => { 
    setSubmitError(null); 
    try { 
      const receipt = await addTransaction( 
        { 
          type: values.type, 
          amount: Number(values.amount), 
          category: values.category, 
          note: values.note.trim(), 
          occurred_on: values.occurredOn.trim(), 
        }, 
        photo, 
      ); 
      if (receipt === 'failed') { 
        // The transaction is saved; only the photo failed. 
        Alert.alert('Saved, but no receipt', 'Your transaction was saved, but the receipt photo could not be uploaded.'); 
      } 
      router.back(); 
    } catch (e) { 
      // Keep everything the user typed (and the photo) so they can try again. 
      setSubmitError(e instanceof Error ? e.message : 'Could not save the transaction. Please try again.'); 
    } 
  }); 
 
  return ( 
    <Screen title="Add Transaction" left="close"> 
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}> 
        <ScrollView 
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} 
          keyboardShouldPersistTaps="handled" 
        > 
          {submitError ? <Notice kind="error" message={submitError} /> : null} 
 
          <Controller 
            control={control} 
            name="type" 
            render={({ field }) => ( 
              <Segmented 
                options={[ 
                  { value: 'expense', label: 'Expense' }, 
                  { value: 'income', label: 'Income' }, 
                ]} 
                value={field.value} 
                onChange={field.onChange} 
              /> 
            )} 
          /> 
 
          <TextField control={control} name="amount" label="Amount" placeholder="0.00" keyboardType="decimal-pad" prefix="$" large /> 
          <SelectField control={control} name="category" label="Category" placeholder="Choose a category" options={categoriesFor(type)} /> 
          <TextField control={control} name="occurredOn" label="Date" placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" maxLength={10} /> 
          <TextField control={control} name="note" label="Note (optional)" placeholder="Up to 100 characters" autoCapitalize="sentences" maxLength={100} /> 
 
          <ReceiptPicker photo={photo} onChange={setPhoto} /> 
 
          <Button title="Save Transaction" onPress={onSubmit} disabled={!isValid} loading={isSubmitting} /> 
          <View style={{ height: 8 }} /> 
          <Text style={[styles.hint, { color: colors.textSecondary }]}> 
            Save turns on once the amount, category and date are valid. 
          </Text> 
        </ScrollView> 
      </KeyboardAvoidingView> 
    </Screen> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { padding: 20 }, 
  hint: { fontSize: 12, textAlign: 'center' }, 
}); 