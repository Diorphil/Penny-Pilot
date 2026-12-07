import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export type TransactionType = 'income' | 'expense';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Rent',
  'Entertainment',
  'Shopping',
  'Other',
] as const;

export const INCOME_CATEGORIES = ['Salary', 'Gift', 'Other income'] as const;

export type CategoryMeta = { color: string; icon: IconName };

// Category colours from the Phase 2 design system.
export const CATEGORY_META: Record<string, CategoryMeta> = {
  Food: { color: '#E08A1E', icon: 'restaurant-outline' },
  Transport: { color: '#2F7FC1', icon: 'bus-outline' },
  Rent: { color: '#6C4AB6', icon: 'home-outline' },
  Entertainment: { color: '#D6457D', icon: 'film-outline' },
  Shopping: { color: '#1AA6A6', icon: 'bag-outline' },
  Other: { color: '#7A8794', icon: 'ellipsis-horizontal-circle-outline' },
  Salary: { color: '#1E8E5A', icon: 'cash-outline' },
  Gift: { color: '#1E8E5A', icon: 'gift-outline' },
  'Other income': { color: '#1E8E5A', icon: 'add-circle-outline' },
};

export const FALLBACK_META: CategoryMeta = { color: '#7A8794', icon: 'help-circle-outline' };

export function categoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category] ?? FALLBACK_META;
}

export function categoriesFor(type: TransactionType): readonly string[] {
  return type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
}
