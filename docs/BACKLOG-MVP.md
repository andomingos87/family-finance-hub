# Backlog MVP — Family Finance Hub

Épicos priorizados com critérios de aceite testáveis.

## Épico A — Autenticação e família

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| A1 | Como usuário, quero entrar com email/senha para acessar meus dados | Login com Supabase Auth; sessão persistida; logout limpa sessão |
| A2 | Como novo usuário, quero uma família criada automaticamente | Após primeiro login, existe `families` + `family_members` (owner) vinculado ao `auth.uid()` |
| A3 | Como membro, só vejo dados da minha família | RLS: queries de outra `family_id` retornam vazio ou erro de policy |

## Épico B — Categorias dinâmicas

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| B1 | Como usuário, quero criar categorias de receita e despesa | CRUD categorias com `kind` income/expense; nome único por família + kind |
| B2 | Como usuário, quero subcategorias expansíveis | `parent_id` opcional; UI agrupa por pai e permite expandir/colapsar |

## Épico C — Receitas

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| C1 | Como usuário, quero registrar receita (salário, freelancer, outros) | Tipo de receita obrigatório; valor > 0; data de competência; categoria income |
| C2 | Como usuário, quero receita única ou recorrente | Modo único: 1 linha; recorrente: gera instâncias com `recurrence_group_id` e frequência até fim ou limite |
| C3 | Como usuário, quero editar e excluir receitas | Update/delete apenas da própria família; lista atualiza |

## Épico D — Despesas

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| D1 | Como usuário, quero despesa fixa ou variável | `expense_type` obrigatório para despesa |
| D2 | Como usuário, quero despesa única, recorrente ou parcelada | Recorrente: frequência + fim opcional; parcelada: N parcelas com índice 1..N e mesmo grupo |
| D3 | Como usuário, quero status planejado/pago | Campo `status` editável |

## Épico E — Dashboard e listas

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| E1 | Como usuário, quero ver receitas e despesas numa lista | Dashboard unificado; totais receita/despesa/saldo no período |
| E2 | Como usuário, quero filtrar e ordenar | Filtros: período, tipo, categoria, status, modo; ordenação: data, valor, categoria |
| E3 | Como usuário, quero páginas dedicadas | Rotas `/receitas` e `/despesas` com listas filtradas por kind |

## Épico F — Segurança e qualidade

| ID | História | Critérios de aceite |
|----|----------|---------------------|
| F1 | Como time, precisamos de RLS consistente | Policies em todas as tabelas multi-tenant; teste manual com 2 usuários |
| F2 | Como time, precisamos build e lint limpos | `npm run build` e `npm run lint` sem erros |

## Definição de pronto (DoD)

- Funcionalidade cobre critérios da história
- Validação no cliente (Zod) alinhada ao schema
- Estados de loading/erro/vazio na UI
- Sem regressão nas rotas principais
