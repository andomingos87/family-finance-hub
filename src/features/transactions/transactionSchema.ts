import { z } from "zod";

export const incomeSourceSchema = z.enum(["salary", "freelancer", "other"]);
export const expenseKindSchema = z.enum(["fixed", "variable"]);
export const entryModeSchema = z.enum(["single", "recurring", "installment"]);
export const recurrenceFrequencySchema = z.enum([
  "weekly",
  "biweekly",
  "monthly",
  "quarterly",
  "yearly",
]);

const baseSchema = z.object({
  categoryId: z.string().uuid(),
  amount: z.coerce.number().positive(),
  description: z.string().max(500).optional().default(""),
  competenceDate: z.string().min(1),
});

export const incomeFormSchema = baseSchema.extend({
  kind: z.literal("income"),
  incomeSource: incomeSourceSchema,
  entryMode: entryModeSchema,
  recurrenceFrequency: recurrenceFrequencySchema.optional(),
  recurrenceEndDate: z.string().optional().nullable(),
  installmentCount: z.coerce.number().int().positive().optional(),
});

export const expenseFormSchema = baseSchema.extend({
  kind: z.literal("expense"),
  expenseKind: expenseKindSchema,
  entryMode: entryModeSchema,
  recurrenceFrequency: recurrenceFrequencySchema.optional(),
  recurrenceEndDate: z.string().optional().nullable(),
  installmentCount: z.coerce.number().int().positive().optional(),
});

export type IncomeFormValues = z.infer<typeof incomeFormSchema>;
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

export const incomeFormSchemaRefined = incomeFormSchema.superRefine((val, ctx) => {
  if (val.entryMode === "recurring" && !val.recurrenceFrequency) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Selecione a frequência",
      path: ["recurrenceFrequency"],
    });
  }
  if (val.entryMode === "installment" && !val.installmentCount) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Informe o número de parcelas",
      path: ["installmentCount"],
    });
  }
});

export const expenseFormSchemaRefined = expenseFormSchema.superRefine((val, ctx) => {
  if (val.entryMode === "recurring" && !val.recurrenceFrequency) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Selecione a frequência",
      path: ["recurrenceFrequency"],
    });
  }
  if (val.entryMode === "installment" && !val.installmentCount) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Informe o número de parcelas",
      path: ["installmentCount"],
    });
  }
});

export type IncomeFormParsed = z.infer<typeof incomeFormSchemaRefined>;
export type ExpenseFormParsed = z.infer<typeof expenseFormSchemaRefined>;
