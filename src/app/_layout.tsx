import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { FinanceProvider } from '@/context/FinanceContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';

// Keep the splash screen up until the saved session and theme have been read.
void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { session, loading } = useAuth();
  const { ready, theme } = useTheme();
  const waiting = loading || !ready;

  useEffect(() => {
    if (!waiting) void SplashScreen.hideAsync();
  }, [waiting]);

  // While the saved session is being restored we show a loading screen, so the
  // Sign In screen never flashes for a user who is already signed in.
  if (waiting) return <LoadingScreen />;

  const signedIn = !!session;

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Screens that need a signed-in user. Stack.Protected removes them completely when signed out. */}
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add-transaction" options={{ presentation: 'modal' }} />
          <Stack.Screen name="transaction/[id]" />
        </Stack.Protected>
        {/* Screens for a signed-out user. */}
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          <RootStack />
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
