import { Ionicons } from '@expo/vector-icons'; 
import { router } from 'expo-router'; 
import { Pressable, StyleSheet } from 'react-native'; 
import { useTheme } from '@/context/ThemeContext'; 
 
/** The round + button that opens Add Transaction. */ 
export function Fab() { 
  const { colors } = useTheme(); 
  return ( 
    <Pressable 
      accessibilityRole="button" 
      accessibilityLabel="Add transaction" 
      onPress={() => router.push('/add-transaction')} 
      style={[styles.fab, { backgroundColor: colors.primary }]} 
    > 
      <Ionicons name="add" size={30} color={colors.onPrimary} /> 
    </Pressable> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  fab: { 
    position: 'absolute', 
    right: 20, 
    bottom: 20, 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    alignItems: 'center', 
    justifyContent: 'center', 
    elevation: 6, 
    shadowColor: '#000', 
    shadowOpacity: 0.2, 
    shadowRadius: 6, 
    shadowOffset: { width: 0, height: 3 }, 
  }, 
}); 
