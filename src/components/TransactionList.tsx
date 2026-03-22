import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { formatDateShort, formatMoneyBRL } from "@/lib/format";
import { isDateInRange } from "@/lib/recurrence";
import type { Category, TransactionRow, TransactionStatus } from "@/types/database";
import { useDeleteTransaction, useUpdateTransactionStatus } from "@/hooks/useTransactions";

export type KindFilter = "all" | "income" | "expense";

export type SortKey =
  | "date_desc"
  | "date_asc"
  | "amount_desc"
  | "amount_asc"
  | "category";

type Props = {
  transactions: TransactionRow[];
  categories: Category[];
  kindFilter: KindFilter;
  month: string;
  categoryFilter: string;
  statusFilter: TransactionStatus | "";
  entryModeFilter: "" | TransactionRow["entry_mode"];
  sortKey: SortKey;
  groupByCategory: boolean;
};

function categoryLabel(
  categories: Category[],
  id: string,
): string {
  const map = new Map(categories.map((c) => [c.id, c]));
  const cat = map.get(id);
  if (!cat) {
    return "Sem categoria";
  }
  if (cat.parent_id) {
    const parent = map.get(cat.parent_id);
    return parent ? `${parent.name} › ${cat.name}` : cat.name;
  }
  return cat.name;
}

function sortTransactions(
  rows: TransactionRow[],
  sortKey: SortKey,
  categories: Category[],
): TransactionRow[] {
  const catName = (id: string) => categoryLabel(categories, id);
  const copy = [...rows];
  copy.sort((a, b) => {
    switch (sortKey) {
      case "date_desc":
        return b.competence_date.localeCompare(a.competence_date);
      case "date_asc":
        return a.competence_date.localeCompare(b.competence_date);
      case "amount_desc":
        return b.amount - a.amount;
      case "amount_asc":
        return a.amount - b.amount;
      case "category":
        return catName(a.category_id).localeCompare(catName(b.category_id));
      default: {
        const _never: never = sortKey;
        return _never;
      }
    }
  });
  return copy;
}

export function TransactionList({
  transactions,
  categories,
  kindFilter,
  month,
  categoryFilter,
  statusFilter,
  entryModeFilter,
  sortKey,
  groupByCategory,
}: Props) {
  const del = useDeleteTransaction();
  const upd = useUpdateTransactionStatus();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const start = `${month}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const end = `${month}-${String(lastDay).padStart(2, "0")}`;

    return transactions.filter((t) => {
      if (kindFilter !== "all" && t.kind !== kindFilter) {
        return false;
      }
      if (categoryFilter && t.category_id !== categoryFilter) {
        return false;
      }
      if (statusFilter && t.status !== statusFilter) {
        return false;
      }
      if (entryModeFilter && t.entry_mode !== entryModeFilter) {
        return false;
      }
      return isDateInRange(t.competence_date, start, end);
    });
  }, [
    transactions,
    kindFilter,
    month,
    categoryFilter,
    statusFilter,
    entryModeFilter,
  ]);

  const sorted = useMemo(
    () => sortTransactions(filtered, sortKey, categories),
    [filtered, sortKey, categories],
  );

  const grouped = useMemo(() => {
    const map = new Map<string, TransactionRow[]>();
    for (const t of sorted) {
      const key = t.category_id;
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    }
    return map;
  }, [sorted]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!sorted.length) {
    return <p className="muted">Nenhum lançamento neste período.</p>;
  }

  const renderRow = (t: TransactionRow) => (
    <li key={t.id} className="tx-row">
      <div className="tx-main">
        <div className="tx-title">
          <span className={`pill kind-${t.kind}`}>
            {t.kind === "income" ? "Receita" : "Despesa"}
          </span>
          <strong>{t.description || "(sem descrição)"}</strong>
        </div>
        <div className="tx-meta">
          <span>{formatDateShort(t.competence_date)}</span>
          <span className="tx-amount">{formatMoneyBRL(t.amount)}</span>
        </div>
        <div className="tx-extra">
          {t.kind === "income" && t.income_source ? (
            <span className="tag">{t.income_source}</span>
          ) : null}
          {t.kind === "expense" && t.expense_kind ? (
            <span className="tag">{t.expense_kind}</span>
          ) : null}
          {t.entry_mode === "installment" ? (
            <span className="tag subtle">parcelado</span>
          ) : null}
          {t.recurrence_group_id ? (
            <span className="tag subtle">recorrente</span>
          ) : null}
          {t.installment_index && t.installment_total ? (
            <span className="tag subtle">
              Parc. {t.installment_index}/{t.installment_total}
            </span>
          ) : null}
        </div>
      </div>
      <div className="tx-actions">
        <select
          className="input compact"
          value={t.status}
          onChange={(e) =>
            upd.mutate({
              id: t.id,
              status: e.target.value as TransactionStatus,
            })
          }
        >
          {t.kind === "income" ? (
            <>
              <option value="planned">Planejado</option>
              <option value="received">Recebido</option>
            </>
          ) : (
            <>
              <option value="planned">Planejado</option>
              <option value="paid">Pago</option>
            </>
          )}
        </select>
        <button
          type="button"
          className="icon-btn danger"
          aria-label="Excluir"
          onClick={() => {
            if (confirm("Excluir este lançamento?")) {
              del.mutate(t.id);
            }
          }}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </li>
  );

  if (!groupByCategory) {
    return <ul className="tx-list">{sorted.map(renderRow)}</ul>;
  }

  const groupKeys = Array.from(grouped.keys());
  return (
    <div className="tx-groups">
      {groupKeys.map((gid) => {
        const rows = grouped.get(gid) ?? [];
        const label = categoryLabel(categories, gid);
        const open = openGroups[gid] !== false;
        return (
          <section key={gid} className="tx-group">
            <button
              type="button"
              className="tx-group-header"
              onClick={() => toggleGroup(gid)}
            >
              {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              <span>{label}</span>
              <span className="tx-group-count">{rows.length}</span>
            </button>
            {open ? <ul className="tx-list">{rows.map(renderRow)}</ul> : null}
          </section>
        );
      })}
    </div>
  );
}
