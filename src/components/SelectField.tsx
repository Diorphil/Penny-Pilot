import { Ionicons } from '@expo/vector-icons'; 
import { useState } from 'react'; 
import { Controller } from 'react-hook-form'; 
import type { Control, FieldPath, FieldValues } from 'react-hook-form'; 
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native'; 
import { categoryMeta } from '@/constants/categories'; 
import { useTheme } from '@/context/ThemeContext'; 
 
type Props<T extends FieldValues> = { 
  control: Control<T>; 
  name: FieldPath<T>; 
  label: string; 
  placeholder: string; 
  options: readonly string[]; 
}; 
 
/** A dropdown for choosing a category. */ 
export function SelectField<T extends FieldValues>({ control, name, label, placeholder, options }: Props<T>) { 
  const { colors } = useTheme(); 
  const [open, setOpen] = useState(false); 
 
  return ( 
    <Controller 
      control={control} 
      name={name} 
      render={({ field, fieldState, formState }) => { 
        const value = field.value as string; 
        const showError = !!fieldState.error && (fieldState.isTouched || formState.isSubmitted); 
        return ( 
          <View style={styles.wrap}> 
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text> 
            <Pressable 
              accessibilityRole="button" 
              accessibilityLabel={`${label}: ${value || placeholder}`} 
              onPress={() => setOpen(true)} 
              style={[ 
                styles.field, 
                { 
                  backgroundColor: showError ? colors.errorBg : colors.inputBg, 
                  borderColor: showError ? colors.expense : colors.border, 
                }, 
              ]} 
            > 
              {value ? <View style={[styles.dot, { backgroundColor: categoryMeta(value).color }]} /> : null} 
              <Text style={[styles.value, { color: value ? colors.text : colors.textSecondary }]}> 
                {value || placeholder} 
              </Text> 
              <Ionicons name="chevron-down" size={20} color={colors.textSecondary} /> 
            </Pressable> 
            {showError ? ( 
              <Text style={[styles.error, { color: colors.expense }]}>{fieldState.error?.message}</Text> 
            ) : null} 
 
            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}> 
              <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={() => setOpen(false)}> 
                <View style={[styles.sheet, { backgroundColor: colors.card }]}> 
                  <Text style={[styles.sheetTitle, { color: colors.text }]}>{label}</Text> 
                  <FlatList 
                    data={[...options]} 
                    keyExtractor={(item) => item} 
                    renderItem={({ item }) => ( 
                      <Pressable 
                        accessibilityRole="button" 
                        onPress={() => { 
                          field.onChange(item); 
                          field.onBlur(); 
                          setOpen(false); 
                        }} 
                        style={styles.option} 
                      > 
                        <View style={[styles.dot, { backgroundColor: categoryMeta(item).color }]} /> 
                        <Text style={[styles.optionText, { color: colors.text }]}>{item}</Text> 
                        {item === value ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null} 
                      </Pressable> 
                    )} 
                  /> 
                </View> 
              </Pressable> 
            </Modal> 
          </View> 
        ); 
      }} 
    /> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  wrap: { marginBottom: 14 }, 
  label: { fontSize: 15, fontWeight: '600', marginBottom: 6 }, 
  field: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    minHeight: 48, 
    borderWidth: 1, 
    borderRadius: 10, 
    paddingHorizontal: 14, 
    gap: 10, 
  }, 
  value: { flex: 1, fontSize: 16 }, 
  dot: { width: 12, height: 12, borderRadius: 6 }, 
  error: { fontSize: 13, marginTop: 6 }, 
  overlay: { flex: 1, justifyContent: 'center', padding: 24 }, 
  sheet: { borderRadius: 14, padding: 16, maxHeight: '70%' }, 
  sheetTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 }, 
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }, 
  optionText: { flex: 1, fontSize: 16 }, 
}); 