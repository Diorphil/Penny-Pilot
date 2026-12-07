import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';

type Props = {
  title: string;
  /** 'back' or 'close' adds a button on the left that returns to the previous screen */
  left?: 'back' | 'close';
};

/** Top bar used on every signed-in screen: title on the left, account icon on the right. */
export function Header({ title, left }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingTop: insets.top + 8, backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.side}>
        {left ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={left === 'back' ? 'Go back' : 'Close'}
            hitSlop={8}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.iconButton}
          >
            <Ionicons name={left === 'back' ? 'arrow-back' : 'close'} size={26} color={colors.text} />
          </Pressable>
        ) : null}
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Account and settings"
        // Shortcut to the Settings tab (not a separate screen).
        onPress={() => router.navigate('/settings')}
        style={[styles.account, { backgroundColor: colors.primary }]}
      >
        <Ionicons name="person" size={18} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  side: { minWidth: 36, alignItems: 'flex-start' },
  iconButton: { width: 36, height: 36, justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700' },
  account: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
