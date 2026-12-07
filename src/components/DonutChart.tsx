import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/context/ThemeContext';

type Slice = { value: number; color: string };

/** A donut chart drawn with SVG circles. `centerTop` and `centerBottom` sit in the middle. */
export function DonutChart({
  data,
  centerTop,
  centerBottom,
  size = 130,
}: {
  data: Slice[];
  centerTop: string;
  centerBottom: string;
  size?: number;
}) {
  const { colors } = useTheme();
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, s) => sum + s.value, 0);
  let offset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.track} strokeWidth={stroke} fill="none" />
        {total > 0
          ? data.map((slice, index) => {
              const length = (slice.value / total) * circumference;
              const circle = (
                <Circle
                  key={index}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={slice.color}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  rotation={-90}
                  origin={`${size / 2}, ${size / 2}`}
                />
              );
              offset += length;
              return circle;
            })
          : null}
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.top, { color: colors.textSecondary }]}>{centerTop}</Text>
        <Text style={[styles.bottom, { color: colors.text }]}>{centerBottom}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  top: { fontSize: 12 },
  bottom: { fontSize: 16, fontWeight: '700' },
});
