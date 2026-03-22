export type CategoryKind = "income" | "expense";

export type IncomeSource = "salary" | "freelancer" | "other";

export type ExpenseKind = "fixed" | "variable";

export type EntryMode = "single" | "recurring" | "installment";

export type RecurrenceFrequency =
  | "weekly"
  | "biweekly"
  | "monthly"
  | "quarterly"
  | "yearly";

export type TransactionKind = "income" | "expense";

export type TransactionStatus = "planned" | "paid" | "received";

export interface Family {
  id: string;
  name: string;
  created_at: string;
}

export interface FamilyMember {
  id: string;
  family_id: string;
  user_id: string;
  role: "owner" | "member";
  created_at: string;
}

export interface Category {
  id: string;
  family_id: string;
  kind: CategoryKind;
  name: string;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  family_id: string;
  category_id: string;
  kind: TransactionKind;
  amount: number;
  description: string;
  competence_date: string;
  income_source: IncomeSource | null;
  expense_kind: ExpenseKind | null;
  entry_mode: EntryMode;
  recurrence_frequency: RecurrenceFrequency | null;
  recurrence_start_date: string | null;
  recurrence_end_date: string | null;
  installment_total: number | null;
  installment_index: number | null;
  installment_group_id: string | null;
  recurrence_group_id: string | null;
  status: TransactionStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
