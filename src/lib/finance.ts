import { EXPENSE_CATEGORIES } from '@/constants/categories';
import type { Budget } from '@/types/budget';
import type { Transaction } from '@/types/transaction';
import { monthKeyOf, shiftMonth } from './format';

export function sortTransactions(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    if (a.occurred_on !== b.occurred_on) return a.occurred_on < b.occurred_on ? 1 : -1;
    return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0;
  });
}

export function inMonth(list: Transaction[], month: string): Transaction[] {
  return list.filter((t) => monthKeyOf(t.occurred_on) === month);
}

export function totals(list: Transaction[]) {
  let income = 0;
  let expenses = 0;
  for (const t of list) {
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  }
  // Round to cents so floating point noise never reaches the screen.
  income = Math.round(income * 100) / 100;
  expenses = Math.round(expenses * 100) / 100;
  return { income, expenses, balance: Math.round((income - expenses) * 100) / 100 };
}

/** Expense total per category, biggest first. */
export function spendingByCategory(list: Transaction[]): { category: string; total: number }[] {
  const map = new Map<string, number>();
  for (const t of list) {
    if (t.type !== 'expense') continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, total]) => ({ category, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
}

/** Income and expenses for the 3 months ending at `month` (oldest first). */
export function lastThreeMonths(all: Transaction[], month: string) {
  return [shiftMonth(month, -2), shiftMonth(month, -1), month].map((key) => ({
    key,
    ...totals(inMonth(all, key)),
  }));
}

export type BudgetRow = {
  category: string;
  limit: number | null;
  spent: number;
  percent: number; // 0 when there is no budget
};

export function budgetRows(list: Transaction[], budgets: Budget[]): BudgetRow[] {
  const spent = new Map(spendingByCategory(list).map((s) => [s.category, s.total]));
  return EXPENSE_CATEGORIES.map((category) => {
    const budget = budgets.find((b) => b.category === category);
    const limit = budget ? budget.monthly_limit : null;
    const amount = spent.get(category) ?? 0;
    return {
      category,
      limit,
      spent: amount,
      percent: limit ? Math.round((amount / limit) * 100) : 0,
    };
  });
}

export function budgetSummary(rows: BudgetRow[]) {
  const withBudget = rows.filter((r) => r.limit !== null);
  const limit = withBudget.reduce((sum, r) => sum + (r.limit ?? 0), 0);
  const spent = withBudget.reduce((sum, r) => sum + r.spent, 0);
  return {
    hasBudgets: withBudget.length > 0,
    limit: Math.round(limit * 100) / 100,
    spent: Math.round(spent * 100) / 100,
    left: Math.round((limit - spent) * 100) / 100,
    percent: limit > 0 ? Math.round((spent / limit) * 100) : 0,
  };
}
