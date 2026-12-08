import { Ionicons } from '@expo/vector-icons'; 
import { zodResolver } from '@hookform/resolvers/zod'; 
import { Link, router } from 'expo-router'; 
import { useState } from 'react'; 
import { useForm } from 'react-hook-form'; 
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { Button } from '@/components/Button'; 
import { Notice } from '@/components/Notice'; 
import { TextField } from '@/components/TextField'; 
import { useTheme } from '@/context/ThemeContext'; 
import { isSupabaseConfigured, supabase } from '@/lib/supabase'; 
import { signUpSchema } from '@/schemas/authSchemas'; 
import type { SignUpValues } from '@/schemas/authSchemas'; 
 
function friendlyAuthError(message: string): string { 
  if (/already registered|already been registered/i.test(message)) return 'An account with this email already exists. Try signing in.'; 
  if (/network|fetch/i.test(message)) return 'Could not reach the server. Check your internet connection.'; 
  return message; 
} 
 
export default function SignUpScreen() { 
  const { colors } = useTheme(); 
  const insets = useSafeAreaInsets(); 
  const [serverError, setServerError] = useState<string | null>(null); 
  // Set when signUp worked but returned no session (email confirmation is turned on). 
  const [needsConfirmation, setNeedsConfirmation] = useState(false); 
 
  const { 
    control, 
    handleSubmit, 
    formState: { isValid, isSubmitting }, 
  } = useForm<SignUpValues>({ 
    resolver: zodResolver(signUpSchema), 
    mode: 'onChange', 
    defaultValues: { email: '', password: '', confirmPassword: '' }, 
  }); 
 
  const onSubmit = handleSubmit(async (values) => { 
    setServerError(null); 
    setNeedsConfirmation(false); 
    const { data, error } = await supabase.auth.signUp({ 
      email: values.email.trim(), 
      password: values.password, 
    }); 
    if (error) { 
      setServerError(friendlyAuthError(error.message)); 
      return; 
    } 
    // Handle the case where signUp returns no session: the user must confirm their email first. 
    if (!data.session) setNeedsConfirmation(true); 
    // If there is a session, Stack.Protected moves the user into the app by itself. 
  }); 
 
  return ( 
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}> 
      <ScrollView 
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]} 
        keyboardShouldPersistTaps="handled" 
      > 
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))} style={styles.back}> 
          <Ionicons name="arrow-back" size={26} color={colors.text} /> 
        </Pressable> 
 
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>Create your account</Text> 
        <Text style={[styles.sub, { color: colors.textSecondary }]}>Track your income and expenses in one place.</Text> 
 
        {!isSupabaseConfigured ? ( 
          <Notice kind="error" message="Supabase is not set up yet. Add your keys to a .env file (see README.md)." /> 
        ) : null} 
        {serverError ? <Notice kind="error" message={serverError} /> : null} 
        {needsConfirmation ? ( 
          <Notice kind="info" message="Account created. We sent you an email: open the link in it to confirm your address, then sign in." /> 
        ) : null} 
 
        <TextField control={control} name="email" label="Email" placeholder="you@example.com" keyboardType="email-address" /> 
        <TextField control={control} name="password" label="Password" placeholder="At least 8 characters, with a number" secure /> 
        <TextField control={control} name="confirmPassword" label="Confirm password" placeholder="Type it again" secure /> 
 
        <Button title="Create Account" onPress={onSubmit} disabled={!isValid} loading={isSubmitting} /> 
 
        <View style={styles.footer}> 
          <Text style={{ color: colors.textSecondary }}>Already have an account? </Text> 
          <Link href="/sign-in" style={{ color: colors.primary, fontWeight: '700' }}> 
            Sign In 
          </Link> 
        </View> 
      </ScrollView> 
    </KeyboardAvoidingView> 
  ); 
} 
 
const styles = StyleSheet.create({ 
  content: { paddingHorizontal: 20 }, 
  back: { width: 44, height: 44, justifyContent: 'center', marginBottom: 12 }, 
  heading: { fontSize: 28, fontWeight: '800' }, 
  sub: { fontSize: 16, marginTop: 4, marginBottom: 24 }, 
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 }, 
}); 