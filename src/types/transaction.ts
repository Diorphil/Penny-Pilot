import type { TransactionType } from '@/constants/categories';

export type Transaction = {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number; // always positive; `type` says the direction
  category: string;
  note: string; // '' when empty
  occurred_on: string; // YYYY-MM-DD
  receipt_path: string | null; // null when there is no receipt
  created_at: string;
};

export type NewTransaction = {
  type: TransactionType;
  amount: number;
  category: string;
  note: string;
  occurred_on: string;
};
