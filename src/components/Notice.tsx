import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

type Props = { kind: 'error' | 'info'; message: string };

/** A short banner for errors and information. Never relies on colour alone: it always has text and an icon. */
export function Notice({ kind, message }: Props) {
  const { colors } = useTheme();
  const isError = kind === 'error';
  const tint = isError ? colors.expense : colors.primary;
  return (
    <View
      accessibilityRole="alert"
      style={[styles.box, { backgroundColor: isError ? colors.errorBg : colors.card, borderColor: tint }]}
    >
      <Ionicons name={isError ? 'alert-circle' : 'information-circle'} size={20} color={tint} />
      <Text style={[styles.text, { color: colors.text }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: 8, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 14, alignItems: 'flex-start' },
  text: { flex: 1, fontSize: 14 },
});
