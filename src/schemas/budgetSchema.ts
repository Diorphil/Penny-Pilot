import { z } from 'zod'; 
 
export const budgetSchema = z.object({ 
  limit: z 
    .string() 
    .trim() 
    .min(1, 'Enter a monthly limit greater than 0') 
    .regex(/^\d+(\.\d{1,2})?$/, 'Use numbers only, with up to 2 decimals (for example 300)') 
    .refine((value) => Number(value) > 0, 'Enter a monthly limit greater than 0') 
    .refine((value) => Number(value) <= 1000000, 'Limit must be $1,000,000 or less'), 
}); 
 
export type BudgetFormValues = z.infer<typeof budgetSchema>; 