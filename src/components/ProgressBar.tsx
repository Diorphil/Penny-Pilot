import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

/** Under 80% navy, 80 to 99% amber, 100% and over red (design system rule). */
export function progressColor(percent: number, colors: { primary: string; warning: string; expense: string }) {
  if (percent >= 100) return colors.expense;
  if (percent >= 80) return colors.warning;
  return colors.primary;
}

export function ProgressBar({ percent }: { percent: number }) {
  const { colors } = useTheme();
  const width = `${Math.min(100, Math.max(0, percent))}%` as const;
  return (
    <View style={[styles.track, { backgroundColor: colors.track }]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.min(100, percent) }}>
      <View style={[styles.fill, { width, backgroundColor: progressColor(percent, colors) }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
