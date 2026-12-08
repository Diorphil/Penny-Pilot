import { z } from 'zod'; 
 
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
 
// All error messages below are written by us, not Zod's defaults. 
const email = z 
  .string() 
  .trim() 
  .min(1, 'Enter your email address') 
  .regex(EMAIL_PATTERN, 'Enter a valid email like you@example.com'); 
 
export const signInSchema = z.object({ 
  email, 
  password: z.string().min(1, 'Enter your password'), 
}); 
 
export const signUpSchema = z 
  .object({ 
    email, 
    password: z 
      .string() 
      .min(8, 'Password must be at least 8 characters') 
      .regex(/\d/, 'Password must include at least one number'), 
    confirmPassword: z.string().min(1, 'Confirm your password'), 
  }) 
  .refine((values) => values.password === values.confirmPassword, { 
    message: 'Passwords do not match', 
    path: ['confirmPassword'], 
  }); 
 
export type SignInValues = z.infer<typeof signInSchema>; 
export type SignUpValues = z.infer<typeof signUpSchema>; 