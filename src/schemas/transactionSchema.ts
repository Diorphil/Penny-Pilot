import { z } from 'zod'; 
import { categoriesFor } from '@/constants/categories'; 
import { isValidISODate } from '@/lib/format'; 
 
export const transactionSchema = z 
  .object({ 
    type: z.enum(['expense', 'income']), 
    // Kept as text while typing; converted to a number on submit. 
    amount: z 
      .string() 
      .trim() 
      .min(1, 'Enter an amount greater than 0') 
      .regex(/^\d+(\.\d{1,2})?$/, 'Use numbers only, with up to 2 decimals (for example 12.50)') 
      .refine((value) => Number(value) > 0, 'Enter an amount greater than 0') 
      .refine((value) => Number(value) <= 1000000, 'Amount must be $1,000,000 or less'), 
    category: z.string().min(1, 'Choose a category'), 
    occurredOn: z 
      .string() 
      .trim() 
      .refine(isValidISODate, 'Enter a real date as YYYY-MM-DD (for example 2026-11-24)'), 
    note: z.string().max(100, 'Note must be 100 characters or fewer'), 
  }) 
  .superRefine((values, ctx) => { 
    if (values.category && !categoriesFor(values.type).includes(values.category)) { 
      ctx.addIssue({ 
        code: 'custom', 
        path: ['category'], 
        message: 'Choose a category that matches the type', 
      }); 
    } 
  }); 
 
export type TransactionFormValues = z.infer<typeof transactionSchema>; 