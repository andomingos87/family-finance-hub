Faça uma varredura em todos os commits de HOJE neste repositório Git e gere um documento markdown resumindo as realizações do dia.

## Instruções

1. Execute `git log --since="midnight" --oneline --no-merges` para obter todos os commits de hoje.
2. Se necessário, use `git log --since="midnight" --stat --no-merges` para entender o escopo real das mudanças.
3. Agrupe os commits por tema/feature, identificando os grandes marcos do dia.
4. Gere o documento em `.dev/space/done-YYYY-MM-DD.md` (com a data de hoje).

## Formato do documento

```markdown
# Done — DD/MM/YYYY

## Resumo do dia
<!-- 1-2 frases sobre o foco principal do dia -->

## Realizações

- **[Tema/Feature]**: Descrição concisa do que foi entregue
- **[Tema/Feature]**: Descrição concisa do que foi entregue
<!-- ... -->
```

## Regras

- Foque em MARCOS e ENTREGAS, não em commits individuais.
- Agrupe commits relacionados em uma única entrada.
- Ignore commits triviais (typos, formatação, ajustes menores) a menos que sejam parte de uma entrega maior.
- Não repita informações. Seja direto e objetivo.
- Use linguagem concisa em português.
- Se não houver commits hoje, informe que não há registros.