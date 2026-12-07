import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Header } from './Header';

type Props = { title: string; left?: 'back' | 'close'; children: ReactNode };

export function Screen({ title, left, children }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <Header title={title} left={left} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
