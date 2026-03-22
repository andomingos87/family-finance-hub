# Gate de revisão técnica — MVP

## Checklist

- [ ] Código com responsabilidades separadas (páginas, hooks, lib, componentes).
- [ ] Validação Zod alinhada às regras de lançamento (recorrente/parcelado).
- [ ] Build de produção sem erros: `npm run build`.
- [ ] Lint sem erros bloqueantes: `npm run lint`.
- [ ] RLS aplicada no banco; teste manual com dois usuários em famílias distintas (após aplicar migration).
- [ ] Variáveis `VITE_SUPABASE_*` documentadas em `.env.example`.
- [ ] Edge Functions classificadas em [edge-functions-publicas-e-protegidas.md](./edge-functions-publicas-e-protegidas.md).

## Critério de aprovação

- Zero bugs críticos/altos abertos no escopo MVP.
- Critérios de aceite do [BACKLOG-MVP.md](./BACKLOG-MVP.md) atendidos.
- Evidência de build bem-sucedido (CI ou log local).

## Critério de reprovação

- Falha de segurança (RLS ausente ou bypass).
- Inconsistência em totais/lançamentos recorrentes ou parcelados.
- Regressão de fluxo principal (login, listagem, criação).

## Registro

| Data | Revisor | Resultado | Notas |
|------|---------|-----------|-------|
| 2026-03-22 | Automatizado (build + lint) | Aprovado para entrega de código | Migration aplicável via SQL Editor; Edge Function `hello` deployada |
