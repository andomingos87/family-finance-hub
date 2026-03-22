import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { buildTransactionRows } from "@/features/transactions/buildTransactionInserts";
import {
  expenseFormSchemaRefined,
  incomeFormSchemaRefined,
} from "@/features/transactions/transactionSchema";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { supabase } from "@/lib/supabase";
import type { EntryMode } from "@/types/database";

type RouteKind = "income" | "expense";

function isRouteKind(x: string | undefined): x is RouteKind {
  return x === "income" || x === "expense";
}

export function TransactionEntryPage() {
  const { kind: rawKind } = useParams();
  const navigate = useNavigate();
  const { user, familyId } = useAuth();
  const qc = useQueryClient();
  const kind = isRouteKind(rawKind) ? rawKind : "expense";

  const { data: categories = [] } = useCategories(familyId);

  const filteredCategories = categories.filter((c) => c.kind === kind);

  const incomeForm = useForm({
    resolver: zodResolver(incomeFormSchemaRefined),
    defaultValues: {
      kind: "income" as const,
      categoryId: "",
      amount: 0,
      description: "",
      competenceDate: new Date().toISOString().slice(0, 10),
      incomeSource: "salary" as const,
      entryMode: "single" as const,
      recurrenceFrequency: undefined,
      recurrenceEndDate: null,
      installmentCount: undefined,
    },
  });

  const expenseForm = useForm({
    resolver: zodResolver(expenseFormSchemaRefined),
    defaultValues: {
      kind: "expense" as const,
      categoryId: "",
      amount: 0,
      description: "",
      competenceDate: new Date().toISOString().slice(0, 10),
      expenseKind: "variable" as const,
      entryMode: "single" as const,
      recurrenceFrequency: undefined,
      recurrenceEndDate: null,
      installmentCount: undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (!familyId || !user) {
        throw new Error("Sessão inválida");
      }

      if (kind === "income") {
        const v = incomeForm.getValues();
        const rows = buildTransactionRows({
          familyId,
          userId: user.id,
          categoryId: v.categoryId,
          kind: "income",
          amount: v.amount,
          description: v.description ?? "",
          competenceDate: v.competenceDate,
          incomeSource: v.incomeSource,
          expenseKind: null,
          entryMode: v.entryMode,
          recurrenceFrequency: v.recurrenceFrequency ?? null,
          recurrenceEndDate: v.recurrenceEndDate ?? null,
          installmentCount: v.installmentCount ?? null,
        });
        const { error } = await supabase.from("transactions").insert(rows);
        if (error) {
          throw error;
        }
        return;
      }

      const v = expenseForm.getValues();
      const rows = buildTransactionRows({
        familyId,
        userId: user.id,
        categoryId: v.categoryId,
        kind: "expense",
        amount: v.amount,
        description: v.description ?? "",
        competenceDate: v.competenceDate,
        incomeSource: null,
        expenseKind: v.expenseKind,
        entryMode: v.entryMode,
        recurrenceFrequency: v.recurrenceFrequency ?? null,
        recurrenceEndDate: v.recurrenceEndDate ?? null,
        installmentCount: v.installmentCount ?? null,
      });
      const { error } = await supabase.from("transactions").insert(rows);
      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["transactions"] });
      navigate("/");
    },
  });

  const title = kind === "income" ? "Nova receita" : "Nova despesa";

  const onIncomeValid = incomeForm.handleSubmit(() => mutation.mutate());
  const onExpenseValid = expenseForm.handleSubmit(() => mutation.mutate());

  const incomeEntryMode = incomeForm.watch("entryMode") as EntryMode;
  const expenseEntryMode = expenseForm.watch("entryMode") as EntryMode;

  return (
    <div className="page">
      <header className="page-header">
        <Link to="/" className="back-link">
          Voltar
        </Link>
        <h1>{title}</h1>
      </header>

      {kind === "income" ? (
        <form className="form" onSubmit={onIncomeValid}>
          <label className="field">
            <span>Categoria</span>
            <select
              {...incomeForm.register("categoryId", { required: true })}
              className="input"
            >
              <option value="">Selecione</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Origem</span>
            <select {...incomeForm.register("incomeSource")} className="input">
              <option value="salary">Salário</option>
              <option value="freelancer">Freelancer</option>
              <option value="other">Outros</option>
            </select>
          </label>

          <label className="field">
            <span>Valor (R$)</span>
            <input
              type="number"
              step="0.01"
              className="input"
              {...incomeForm.register("amount", { valueAsNumber: true })}
            />
          </label>

          <label className="field">
            <span>Descrição</span>
            <input className="input" {...incomeForm.register("description")} />
          </label>

          <label className="field">
            <span>Data de competência</span>
            <input
              type="date"
              className="input"
              {...incomeForm.register("competenceDate")}
            />
          </label>

          <label className="field">
            <span>Modo</span>
            <select {...incomeForm.register("entryMode")} className="input">
              <option value="single">Única</option>
              <option value="recurring">Recorrente</option>
              <option value="installment">Parcelado</option>
            </select>
          </label>

          {incomeEntryMode === "recurring" ? (
            <>
              <label className="field">
                <span>Frequência</span>
                <select
                  {...incomeForm.register("recurrenceFrequency")}
                  className="input"
                >
                  <option value="">Selecione</option>
                  <option value="weekly">Semanal</option>
                  <option value="biweekly">Quinzenal</option>
                  <option value="monthly">Mensal</option>
                  <option value="quarterly">Trimestral</option>
                  <option value="yearly">Anual</option>
                </select>
              </label>
              <label className="field">
                <span>Data final (opcional)</span>
                <input
                  type="date"
                  className="input"
                  {...incomeForm.register("recurrenceEndDate")}
                />
              </label>
            </>
          ) : null}

          {incomeEntryMode === "installment" ? (
            <label className="field">
              <span>Número de parcelas</span>
              <input
                type="number"
                min={2}
                className="input"
                {...incomeForm.register("installmentCount", {
                  valueAsNumber: true,
                })}
              />
            </label>
          ) : null}

          {mutation.isError ? (
            <p className="error">
              {(mutation.error as Error).message ?? "Erro ao salvar"}
            </p>
          ) : null}

          <button type="submit" className="btn primary" disabled={mutation.isPending}>
            {mutation.isPending ? "Salvando…" : "Salvar"}
          </button>
        </form>
      ) : (
        <form className="form" onSubmit={onExpenseValid}>
          <label className="field">
            <span>Categoria</span>
            <select
              {...expenseForm.register("categoryId", { required: true })}
              className="input"
            >
              <option value="">Selecione</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Tipo</span>
            <select {...expenseForm.register("expenseKind")} className="input">
              <option value="fixed">Fixa</option>
              <option value="variable">Variável</option>
            </select>
          </label>

          <label className="field">
            <span>Valor (R$)</span>
            <input
              type="number"
              step="0.01"
              className="input"
              {...expenseForm.register("amount", { valueAsNumber: true })}
            />
          </label>

          <label className="field">
            <span>Descrição</span>
            <input className="input" {...expenseForm.register("description")} />
          </label>

          <label className="field">
            <span>Data de competência</span>
            <input
              type="date"
              className="input"
              {...expenseForm.register("competenceDate")}
            />
          </label>

          <label className="field">
            <span>Modo</span>
            <select {...expenseForm.register("entryMode")} className="input">
              <option value="single">Única</option>
              <option value="recurring">Recorrente</option>
              <option value="installment">Parcelado</option>
            </select>
          </label>

          {expenseEntryMode === "recurring" ? (
            <>
              <label className="field">
                <span>Frequência</span>
                <select
                  {...expenseForm.register("recurrenceFrequency")}
                  className="input"
                >
                  <option value="">Selecione</option>
                  <option value="weekly">Semanal</option>
                  <option value="biweekly">Quinzenal</option>
                  <option value="monthly">Mensal</option>
                  <option value="quarterly">Trimestral</option>
                  <option value="yearly">Anual</option>
                </select>
              </label>
              <label className="field">
                <span>Data final (opcional)</span>
                <input
                  type="date"
                  className="input"
                  {...expenseForm.register("recurrenceEndDate")}
                />
              </label>
            </>
          ) : null}

          {expenseEntryMode === "installment" ? (
            <label className="field">
              <span>Número de parcelas</span>
              <input
                type="number"
                min={2}
                className="input"
                {...expenseForm.register("installmentCount", {
                  valueAsNumber: true,
                })}
              />
            </label>
          ) : null}

          {mutation.isError ? (
            <p className="error">
              {(mutation.error as Error).message ?? "Erro ao salvar"}
            </p>
          ) : null}

          <button type="submit" className="btn primary" disabled={mutation.isPending}>
            {mutation.isPending ? "Salvando…" : "Salvar"}
          </button>
        </form>
      )}
    </div>
  );
}
