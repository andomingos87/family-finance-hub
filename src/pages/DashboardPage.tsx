import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  TransactionList,
  type KindFilter,
  type SortKey,
} from "@/components/TransactionList";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { useTransactions } from "@/hooks/useTransactions";
import { formatMoneyBRL } from "@/lib/format";
import type { TransactionRow, TransactionStatus } from "@/types/database";

function monthValue(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function DashboardPage() {
  const { familyId } = useAuth();
  const { data: txs = [], isLoading } = useTransactions(familyId);
  const { data: categories = [] } = useCategories(familyId);

  const [month, setMonth] = useState(monthValue());
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "">("");
  const [entryModeFilter, setEntryModeFilter] = useState<
    "" | TransactionRow["entry_mode"]
  >("");
  const [sortKey, setSortKey] = useState<SortKey>("date_desc");
  const [groupByCategory, setGroupByCategory] = useState(true);

  const totals = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const start = `${month}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const end = `${month}-${String(lastDay).padStart(2, "0")}`;

    let income = 0;
    let expense = 0;
    for (const t of txs) {
      if (t.competence_date < start || t.competence_date > end) {
        continue;
      }
      if (t.kind === "income") {
        income += Number(t.amount);
      } else {
        expense += Number(t.amount);
      }
    }
    return { income, expense, balance: income - expense };
  }, [txs, month]);

  return (
    <div className="page">
      <header className="page-header hero">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Finanças da família</h1>
        </div>
        <div className="hero-actions">
          <Link className="btn secondary" to="/lancamento/income">
            + Receita
          </Link>
          <Link className="btn primary" to="/lancamento/expense">
            + Despesa
          </Link>
        </div>
      </header>

      <section className="cards">
        <article className="stat">
          <span className="stat-label">Receitas</span>
          <strong className="stat-value positive">
            {formatMoneyBRL(totals.income)}
          </strong>
        </article>
        <article className="stat">
          <span className="stat-label">Despesas</span>
          <strong className="stat-value negative">
            {formatMoneyBRL(totals.expense)}
          </strong>
        </article>
        <article className="stat">
          <span className="stat-label">Saldo</span>
          <strong
            className={`stat-value ${totals.balance >= 0 ? "positive" : "negative"}`}
          >
            {formatMoneyBRL(totals.balance)}
          </strong>
        </article>
      </section>

      <section className="panel">
        <div className="filters">
          <label className="field inline">
            <span>Mês</span>
            <input
              type="month"
              className="input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </label>
          <label className="field inline">
            <span>Tipo</span>
            <select
              className="input"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as KindFilter)}
            >
              <option value="all">Todos</option>
              <option value="income">Receitas</option>
              <option value="expense">Despesas</option>
            </select>
          </label>
          <label className="field inline">
            <span>Categoria</span>
            <select
              className="input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.kind === "income" ? "[R] " : "[D] "}
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field inline">
            <span>Status</span>
            <select
              className="input"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as TransactionStatus | "")
              }
            >
              <option value="">Todos</option>
              <option value="planned">Planejado</option>
              <option value="paid">Pago</option>
              <option value="received">Recebido</option>
            </select>
          </label>
          <label className="field inline">
            <span>Modo</span>
            <select
              className="input"
              value={entryModeFilter}
              onChange={(e) =>
                setEntryModeFilter(
                  e.target.value as "" | TransactionRow["entry_mode"],
                )
              }
            >
              <option value="">Todos</option>
              <option value="single">Única</option>
              <option value="recurring">Recorrente</option>
              <option value="installment">Parcelado</option>
            </select>
          </label>
          <label className="field inline">
            <span>Ordenar</span>
            <select
              className="input"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
            >
              <option value="date_desc">Data ↓</option>
              <option value="date_asc">Data ↑</option>
              <option value="amount_desc">Valor ↓</option>
              <option value="amount_asc">Valor ↑</option>
              <option value="category">Categoria A–Z</option>
            </select>
          </label>
          <label className="field inline checkbox">
            <input
              type="checkbox"
              checked={groupByCategory}
              onChange={(e) => setGroupByCategory(e.target.checked)}
            />
            <span>Agrupar por categoria</span>
          </label>
        </div>

        {isLoading ? (
          <p className="muted">Carregando…</p>
        ) : (
          <TransactionList
            transactions={txs}
            categories={categories}
            kindFilter={kindFilter}
            month={month}
            categoryFilter={categoryFilter}
            statusFilter={statusFilter}
            entryModeFilter={entryModeFilter}
            sortKey={sortKey}
            groupByCategory={groupByCategory}
          />
        )}
      </section>
    </div>
  );
}
