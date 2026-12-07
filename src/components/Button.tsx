import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger' | 'destructive' | 'text';
  disabled?: boolean;
  loading?: boolean;
};

export function Button({ title, onPress, variant = 'primary', disabled, loading }: Props) {
  const { colors } = useTheme();
  const off = disabled || loading;

  let background = colors.primary;
  let border = colors.primary;
  let color = colors.onPrimary;
  if (variant === 'outline') {
    background = colors.card;
    border = colors.border;
    color = colors.text;
  } else if (variant === 'danger') {
    background = colors.card;
    border = colors.expense;
    color = colors.expense;
  } else if (variant === 'destructive') {
    background = colors.expense;
    border = colors.expense;
    color = '#FFFFFF';
  } else if (variant === 'text') {
    background = 'transparent';
    border = 'transparent';
    color = colors.textSecondary;
  }
  if (disabled && variant === 'primary') {
    background = colors.track;
    border = colors.track;
    color = colors.textSecondary;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, borderColor: border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text style={[styles.text, { color }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  text: { fontSize: 16, fontWeight: '700' },
});
