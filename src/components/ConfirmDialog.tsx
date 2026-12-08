import { Modal, StyleSheet, Text, View } from 'react-native'; 
import { useTheme } from '@/context/ThemeContext'; 
import { Button } from './Button'; 
 
type Props = { 
  visible: boolean; 
  title: string; 
  message: string; 
  confirmLabel: string; 
  busy?: boolean; 
  onConfirm: () => void; 
  onCancel: () => void; 
}; 
 
export function ConfirmDialog({ visible, title, message, confirmLabel, busy, onConfirm, onCancel }: Props) { 
  const { colors } = useTheme(); 
  return ( 
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}> 
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}> 
        <View style={[styles.dialog, { backgroundColor: colors.card }]}> 
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text> 
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> 
          <View style={styles.buttons}> 
            <Button title={confirmLabel} variant="destructive" onPress={onConfirm} loading={busy} /> 
            <Button title="Cancel" variant="text" onPress={onCancel} disabled={busy} /> 
          </View> 
        </View> 
      </View> 
    </Modal> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }, 
  dialog: { width: '100%', borderRadius: 16, padding: 20 }, 
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 }, 
  message: { fontSize: 15, marginBottom: 16 }, 
  buttons: { gap: 4 }, 
}); 
