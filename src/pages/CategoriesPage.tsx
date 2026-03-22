import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { supabase } from "@/lib/supabase";
import type { CategoryKind } from "@/types/database";

export function CategoriesPage() {
  const { familyId } = useAuth();
  const qc = useQueryClient();
  const { data: categories = [] } = useCategories(familyId);

  const [name, setName] = useState("");
  const [kind, setKind] = useState<CategoryKind>("expense");
  const [parentId, setParentId] = useState<string>("");

  const insert = useMutation({
    mutationFn: async () => {
      if (!familyId || !name.trim()) {
        throw new Error("Nome obrigatório");
      }
      const { error } = await supabase.from("categories").insert({
        family_id: familyId,
        kind,
        name: name.trim(),
        parent_id: parentId || null,
        sort_order: categories.length,
      });
      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      setName("");
      setParentId("");
      await qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const parents = categories.filter(
    (c) => c.kind === kind && c.parent_id === null,
  );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Organização</p>
          <h1>Categorias</h1>
        </div>
      </header>

      <section className="panel">
        <h2 className="section-title">Nova categoria</h2>
        <form
          className="form grid"
          onSubmit={(e) => {
            e.preventDefault();
            insert.mutate();
          }}
        >
          <label className="field">
            <span>Nome</span>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Tipo</span>
            <select
              className="input"
              value={kind}
              onChange={(e) => setKind(e.target.value as CategoryKind)}
            >
              <option value="income">Receita</option>
              <option value="expense">Despesa</option>
            </select>
          </label>
          <label className="field">
            <span>Pai (opcional)</span>
            <select
              className="input"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">Nenhum</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          {insert.isError ? (
            <p className="error">{(insert.error as Error).message}</p>
          ) : null}
          <button type="submit" className="btn primary" disabled={insert.isPending}>
            {insert.isPending ? "Salvando…" : "Adicionar"}
          </button>
        </form>
      </section>

      <section className="panel">
        <h2 className="section-title">Suas categorias</h2>
        <ul className="simple-list">
          {categories.map((c) => (
            <li key={c.id}>
              <span className={`pill kind-${c.kind === "income" ? "income" : "expense"}`}>
                {c.kind === "income" ? "R" : "D"}
              </span>
              {c.parent_id ? "↳ " : ""}
              {c.name}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
