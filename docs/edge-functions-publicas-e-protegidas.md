# Edge Functions — classificação pública / protegida

Projeto Supabase: `awqtzoefutnfmnbomujt`

| Função | Classificação | JWT | Observação |
|--------|---------------|-----|------------|
| `hello` | **Protegida** | Obrigatório | Health/check; deploy **sem** `--no-verify-jwt` |

## Deploy

- Base: `supabase functions deploy <nome> --project-ref awqtzoefutnfmnbomujt`
- Função **pública**: adicionar `--no-verify-jwt`
- Função **protegida**: **não** usar `--no-verify-jwt`

Consulte também [.cursor/rules/edge-functions-deploy.mdc](../.cursor/rules/edge-functions-deploy.mdc) se existir no workspace.
