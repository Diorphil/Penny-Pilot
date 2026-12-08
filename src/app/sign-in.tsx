import { zodResolver } from '@hookform/resolvers/zod'; 
import { Link } from 'expo-router'; 
import { useState } from 'react'; 
import { useForm } from 'react-hook-form'; 
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { Ionicons } from '@expo/vector-icons'; 
import { Button } from '@/components/Button'; 
import { Notice } from '@/components/Notice'; 
import { TextField } from '@/components/TextField'; 
import { useTheme } from '@/context/ThemeContext'; 
import { signInSchema } from '@/schemas/authSchemas'; 
import type { SignInValues } from '@/schemas/authSchemas'; 
import { isSupabaseConfigured, supabase } from '@/lib/supabase'; 
 
function friendlyAuthError(message: string): string { 
  if (/invalid login credentials/i.test(message)) return 'Email or password is incorrect.'; 
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first. Check your inbox for the link.'; 
  if (/network|fetch/i.test(message)) return 'Could not reach the server. Check your internet connection.'; 
  return message; 
} 
 
export default function SignInScreen() { 
  const { colors } = useTheme(); 
  const insets = useSafeAreaInsets(); 
  const [serverError, setServerError] = useState<string | null>(null); 
 
  const { 
    control, 
    handleSubmit, 
    formState: { isValid, isSubmitting }, 
  } = useForm<SignInValues>({ 
    resolver: zodResolver(signInSchema), 
    mode: 'onChange', 
    defaultValues: { email: '', password: '' }, 
  }); 
 
  const onSubmit = handleSubmit(async (values) => { 
    setServerError(null); 
    const { error } = await supabase.auth.signInWithPassword({ 
      email: values.email.trim(), 
      password: values.password, 
    }); 
    // On success nothing else is needed: the session changes and Stack.Protected swaps the screens. 
    if (error) setServerError(friendlyAuthError(error.message)); 
  }); 
 
  return ( 
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}> 
      <ScrollView 
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]} 
        keyboardShouldPersistTaps="handled" 
      > 
        <View style={styles.brand}> 
          <Ionicons name="navigate-circle-outline" size={64} color={colors.primary} /> 
          <Text style={[styles.name, { color: colors.text }]}>PennyPilot</Text> 
          <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>Welcome back</Text> 
          <Text style={{ color: colors.textSecondary }}>Sign in to see your money</Text> 
        </View> 
 
        {!isSupabaseConfigured ? ( 
          <Notice kind="error" message="Supabase is not set up yet. Add your keys to a .env file (see README.md)." /> 
        ) : null} 
        {serverError ? <Notice kind="error" message={serverError} /> : null} 
 
        <TextField control={control} name="email" label="Email" placeholder="you@example.com" keyboardType="email-address" /> 
        <TextField control={control} name="password" label="Password" placeholder="Your password" secure /> 
 
        <Button title="Sign In" onPress={onSubmit} disabled={!isValid} loading={isSubmitting} /> 
 
        <View style={styles.footer}> 
          <Text style={{ color: colors.textSecondary }}>New here? </Text> 
          <Link href="/sign-up" style={{ color: colors.primary, fontWeight: '700' }}> 
            Create an account 
          </Link> 
        </View> 
      </ScrollView> 
    </KeyboardAvoidingView> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { paddingHorizontal: 20 }, 
  brand: { alignItems: 'center', marginBottom: 28, gap: 4 }, 
  name: { fontSize: 28, fontWeight: '800' }, 
  heading: { fontSize: 24, fontWeight: '700', marginTop: 16 }, 
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 }, 
}); 