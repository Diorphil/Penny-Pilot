import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function SettingsScreen() {
  const { colors, theme, setTheme } = useTheme();
  const { session, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSignOut() {
    setError(null);
    setSigningOut(true);
    try {
      await signOut();
      // Stack.Protected removes the signed-in screens, so the Sign In screen appears by itself.
    } catch {
      setError('Could not sign out. Please try again.');
      setSigningOut(false);
    }
  }

  return (
    <Screen title="Settings">
      <ScrollView contentContainerStyle={styles.content}>
        {error ? <Notice kind="error" message={error} /> : null}

        <Card>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Account</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Signed in as</Text>
              <Text style={[styles.email, { color: colors.text }]}>{session?.user.email ?? 'Unknown'}</Text>
            </View>
            <Ionicons name="person-circle-outline" size={32} color={colors.primary} />
          </View>
        </Card>

        <Card>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>Dark theme</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                {theme === 'dark' ? 'Dark theme is on' : 'Light theme is on'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Dark theme"
              value={theme === 'dark'}
              onValueChange={(on) => setTheme(on ? 'dark' : 'light')}
              trackColor={{ false: colors.track, true: colors.primary }}
            />
          </View>
        </Card>

        <View style={{ marginTop: 8 }}>
          <Button title="Sign Out" variant="danger" onPress={onSignOut} loading={signingOut} />
        </View>

        <Text style={[styles.version, { color: colors.textSecondary }]}>
          PennyPilot 1.0 (course project, not on any app store)
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  email: { fontSize: 17, fontWeight: '700' },
  rowTitle: { fontSize: 16, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 13, marginTop: 20 },
});
