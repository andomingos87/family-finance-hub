import { Link } from "react-router-dom";
import {
  TransactionList,
  type SortKey,
} from "@/components/TransactionList";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { useTransactions } from "@/hooks/useTransactions";
import { useState } from "react";
import type { TransactionStatus } from "@/types/database";

function monthValue(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function IncomePage() {
  const { familyId } = useAuth();
  const { data: txs = [], isLoading } = useTransactions(familyId);
  const { data: categories = [] } = useCategories(familyId);
  const incomeCategories = categories.filter((c) => c.kind === "income");

  const [month, setMonth] = useState(monthValue());
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "">("");
  const [sortKey, setSortKey] = useState<SortKey>("date_desc");
  const [groupByCategory, setGroupByCategory] = useState(true);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Receitas</p>
          <h1>Entradas</h1>
        </div>
        <Link className="btn primary" to="/lancamento/income">
          Nova receita
        </Link>
      </header>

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
            <span>Categoria</span>
            <select
              className="input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">Todas</option>
              {incomeCategories.map((c) => (
                <option key={c.id} value={c.id}>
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
              <option value="received">Recebido</option>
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
            kindFilter="income"
            month={month}
            categoryFilter={categoryFilter}
            statusFilter={statusFilter}
            entryModeFilter={"" as const}
            sortKey={sortKey}
            groupByCategory={groupByCategory}
          />
        )}
      </section>
    </div>
  );
}
