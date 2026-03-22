import { generateInstallmentDates, generateRecurrenceDates } from "@/lib/recurrence";
import type {
  EntryMode,
  ExpenseKind,
  IncomeSource,
  RecurrenceFrequency,
  TransactionStatus,
} from "@/types/database";

export type FormKind = "income" | "expense";

export type BuildArgs = {
  familyId: string;
  userId: string;
  categoryId: string;
  kind: FormKind;
  amount: number;
  description: string;
  competenceDate: string;
  incomeSource: IncomeSource | null;
  expenseKind: ExpenseKind | null;
  entryMode: EntryMode;
  recurrenceFrequency: RecurrenceFrequency | null;
  recurrenceEndDate: string | null;
  installmentCount: number | null;
};

function defaultStatus(): TransactionStatus {
  return "planned";
}

export function buildTransactionRows(args: BuildArgs): Record<string, unknown>[] {
  const baseStatus = defaultStatus();
  const createdBy = args.userId;

  switch (args.entryMode) {
    case "single":
      return [
        {
          family_id: args.familyId,
          category_id: args.categoryId,
          kind: args.kind,
          amount: args.amount,
          description: args.description,
          competence_date: args.competenceDate,
          income_source: args.kind === "income" ? args.incomeSource : null,
          expense_kind: args.kind === "expense" ? args.expenseKind : null,
          entry_mode: "single",
          recurrence_frequency: null,
          recurrence_start_date: null,
          recurrence_end_date: null,
          installment_total: null,
          installment_index: null,
          installment_group_id: null,
          recurrence_group_id: null,
          status: baseStatus,
          created_by: createdBy,
        },
      ];
    case "recurring": {
      if (!args.recurrenceFrequency) {
        throw new Error("Frequência obrigatória");
      }
      const groupId = crypto.randomUUID();
      const dates = generateRecurrenceDates(
        args.competenceDate,
        args.recurrenceFrequency,
        args.recurrenceEndDate,
      );
      return dates.map((d) => ({
        family_id: args.familyId,
        category_id: args.categoryId,
        kind: args.kind,
        amount: args.amount,
        description: args.description,
        competence_date: d,
        income_source: args.kind === "income" ? args.incomeSource : null,
        expense_kind: args.kind === "expense" ? args.expenseKind : null,
        entry_mode: "single",
        recurrence_frequency: args.recurrenceFrequency,
        recurrence_start_date: args.competenceDate,
        recurrence_end_date: args.recurrenceEndDate,
        installment_total: null,
        installment_index: null,
        installment_group_id: null,
        recurrence_group_id: groupId,
        status: baseStatus,
        created_by: createdBy,
      }));
    }
    case "installment": {
      if (!args.installmentCount) {
        throw new Error("Número de parcelas obrigatório");
      }
      const groupId = crypto.randomUUID();
      const dates = generateInstallmentDates(
        args.competenceDate,
        args.installmentCount,
      );
      return dates.map((d, i) => ({
        family_id: args.familyId,
        category_id: args.categoryId,
        kind: args.kind,
        amount: args.amount,
        description: `${args.description} (${i + 1}/${args.installmentCount})`.trim(),
        competence_date: d,
        income_source: args.kind === "income" ? args.incomeSource : null,
        expense_kind: args.kind === "expense" ? args.expenseKind : null,
        entry_mode: "installment",
        recurrence_frequency: null,
        recurrence_start_date: null,
        recurrence_end_date: null,
        installment_total: args.installmentCount,
        installment_index: i + 1,
        installment_group_id: groupId,
        recurrence_group_id: null,
        status: baseStatus,
        created_by: createdBy,
      }));
    }
    default: {
      const _exhaustive: never = args.entryMode;
      return _exhaustive;
    }
  }
}
