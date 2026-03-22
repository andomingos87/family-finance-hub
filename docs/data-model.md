# Modelo de dados (Supabase / Postgres)

## Entidades

### `families`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | PK |
| name | text | Nome exibido |
| created_at | timestamptz | Auditoria |

### `family_members`

Vínculo usuário ↔ família. RLS garante que operações respeitam `auth.uid()`.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| family_id | uuid | FK → families |
| user_id | uuid | FK → auth.users |
| role | text | `owner` \| `member` |

### `categories`

Categorias por família, com hierarquia opcional (`parent_id`).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| kind | enum | `income` \| `expense` |
| parent_id | uuid nullable | Subcategoria |
| is_active | boolean | Soft-disable |

Índice único: `(family_id, kind, name, coalesce(parent_id, zero-uuid))`.

### `transactions`

Lançamentos; uma linha por competência (instâncias geradas para recorrentes/parcelas).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| kind | enum | `income` \| `expense` |
| income_source | enum nullable | `salary` \| `freelancer` \| `other` (obrigatório se income) |
| expense_kind | enum nullable | `fixed` \| `variable` (obrigatório se expense) |
| entry_mode | enum | `single` \| `recurring` \| `installment` |
| recurrence_* | | Metadados de série recorrente |
| installment_* | | Parcela k de N; `installment_group_id` agrupa |
| recurrence_group_id | uuid nullable | Agrupa instâncias de uma mesma recorrência |
| status | enum | `planned` \| `paid` \| `received` |

Regras de consistência adicionais são validadas no app (Zod).

### `attachments` (opcional no MVP)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| storage_path | text | Caminho no bucket Storage |
| transaction_id | uuid | FK |

## RLS

Função auxiliar `user_family_ids()` retorna as famílias do usuário autenticado. Políticas exigem `family_id` ∈ esse conjunto para `categories`, `transactions`, `attachments`.

## Storage

Bucket sugerido: `receipts` (privado). Policies alinhadas a `family_id` no path `family_id/...` — configurar no dashboard após criar bucket.

## Migrations

Arquivo: [supabase/migrations/20260322120000_init_schema.sql](../supabase/migrations/20260322120000_init_schema.sql).
