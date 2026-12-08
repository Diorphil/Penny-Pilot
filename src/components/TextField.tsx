import { Ionicons } from '@expo/vector-icons'; 
import { useState } from 'react'; 
import { Controller } from 'react-hook-form'; 
import type { Control, FieldPath, FieldValues } from 'react-hook-form'; 
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'; 
import type { KeyboardTypeOptions } from 'react-native'; 
import { useTheme } from '@/context/ThemeContext'; 
 
type Props<T extends FieldValues> = { 
  control: Control<T>; 
  name: FieldPath<T>; 
  label: string; 
  placeholder?: string; 
  secure?: boolean; 
  keyboardType?: KeyboardTypeOptions; 
  autoCapitalize?: 'none' | 'sentences'; 
  maxLength?: number; 
  prefix?: string; 
  large?: boolean; 
}; 
 
/** A labelled text input wired to React Hook Form. Shows our own Zod message when invalid. */ 
export function TextField<T extends FieldValues>({ 
  control, 
  name, 
  label, 
  placeholder, 
  secure, 
  keyboardType, 
  autoCapitalize = 'none', 
  maxLength, 
  prefix, 
  large, 
}: Props<T>) { 
  const { colors } = useTheme(); 
  const [hidden, setHidden] = useState(!!secure); 
 
  return ( 
    <Controller 
      control={control} 
      name={name} 
      render={({ field, fieldState, formState }) => { 
        const showError = !!fieldState.error && (fieldState.isTouched || fieldState.isDirty || formState.isSubmitted); 
        return ( 
          <View style={styles.wrap}> 
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text> 
            <View 
              style={[ 
                styles.inputRow, 
                { 
                  backgroundColor: showError ? colors.errorBg : colors.inputBg, 
                  borderColor: showError ? colors.expense : colors.border, 
                }, 
              ]} 
            > 
              {prefix ? ( 
                <Text style={[styles.prefix, large && styles.large, { color: colors.textSecondary }]}> 
                  {prefix} 
                </Text> 
              ) : null} 
              <TextInput 
                accessibilityLabel={label} 
                value={field.value as string} 
                onChangeText={field.onChange} 
                onBlur={field.onBlur} 
                placeholder={placeholder} 
                placeholderTextColor={colors.textSecondary} 
                secureTextEntry={hidden} 
                keyboardType={keyboardType} 
                autoCapitalize={autoCapitalize} 
                autoCorrect={false} 
                maxLength={maxLength} 
                style={[styles.input, large && styles.large, { color: colors.text }]} 
              /> 
              {secure ? ( 
                <Pressable 
                  accessibilityRole="button" 
                  accessibilityLabel={hidden ? 'Show password' : 'Hide password'} 
                  onPress={() => setHidden((h) => !h)} 
                  hitSlop={8} 
                > 
                  <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors.textSecondary} /> 
                </Pressable> 
              ) : null} 
              {showError ? <Ionicons name="alert-circle" size={20} color={colors.expense} /> : null} 
            </View> 
            {showError ? ( 
              <Text accessibilityLiveRegion="polite" style={[styles.error, { color: colors.expense }]}> 
                {fieldState.error?.message} 
              </Text> 
            ) : null} 
          </View> 
        ); 
      }} 
    /> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  wrap: { marginBottom: 14 }, 
  label: { fontSize: 15, fontWeight: '600', marginBottom: 6 }, 
  inputRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    minHeight: 48, 
    borderWidth: 1, 
    borderRadius: 10, 
    paddingHorizontal: 14, 
    gap: 8, 
  }, 
  prefix: { fontSize: 16 }, 
  input: { flex: 1, fontSize: 16, paddingVertical: 10 }, 
  large: { fontSize: 20, fontWeight: '600' }, 
  error: { fontSize: 13, marginTop: 6 }, 
}); 