import { Pressable, StyleSheet, Text, View } from 'react-native'; 
import { useTheme } from '@/context/ThemeContext'; 
 
type Props<T extends string> = { 
  options: { value: T; label: string }[]; 
  value: T; 
  onChange: (value: T) => void; 
}; 
 
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) { 
  const { colors } = useTheme(); 
  return ( 
    <View style={[styles.row, { backgroundColor: colors.track }]}> 
      {options.map((option) => { 
        const selected = option.value === value; 
        return ( 
          <Pressable 
            key={option.value} 
            accessibilityRole="button" 
            accessibilityState={{ selected }} 
            onPress={() => onChange(option.value)} 
            style={[styles.item, selected && { backgroundColor: colors.primary }]} 
          > 
            <Text style={[styles.text, { color: selected ? colors.onPrimary : colors.text }]}> 
              {option.label} 
            </Text> 
          </Pressable> 
        ); 
      })} 
    </View> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  row: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 14 }, 
  item: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, 
  text: { fontSize: 15, fontWeight: '700' }, 
}); 