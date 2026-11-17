# Revisão de conteúdo contra o PDF da guia — BLOQUEADA

**Data:** 2026-11-18 · **Tarefa:** revisar TODO o texto do audiolivro contra
`Guia_Habla_con_mas_confianza-6e9c2.pdf` (fonte da verdade).

## Status: PDF NÃO DISPONÍVEL NO AMBIENTE — nada foi alterado

O PDF **não chegou** ao ambiente (segunda tentativa; na build inicial também
não chegou legível). Verificações feitas nesta execução:

1. `save_uploaded_assets` → "No attachments found on the user message".
2. Busca na árvore do projeto por `**/*.pdf`, `**/*Guia*`, `**/*Habla*` e
   extensões `.docx/.txt/.md/.html/.csv` → nenhum arquivo.
3. `grep` no projeto inteiro por "Guia", "pdf", "anexo", "attachment" →
   apenas referências ao conteúdo atual do app, nenhum caminho de arquivo.
4. Listagem completa da árvore e do banco de dados (PocketBase) → sem o PDF
   em storage ou coleção.

Conforme a instrução da tarefa ("NÃO invente conteúdo: relate exatamente o
que aconteceu e pare"), **nenhum arquivo de conteúdo foi modificado**:

- `src/data/guideParts.ts` (7 partes) — intocado
- `src/data/guideExamples.ts` (3 exemplos de discurso) — intocado
- `src/data/guidePlan21.ts` (plano de 21 dias) — intocado
- `src/data/guideExtras.ts` (extras e listas de emergência) — intocado

Todas as funcionalidades existentes permanecem intactas: TTS em espanhol
neutro, destaque do parágrafo ativo, voz feminina/masculina, velocidades
0.75x–1.5x e progresso no localStorage.

## Como destravar a revisão

Qualquer uma das opções abaixo traz a fonte ao ambiente:

1. **Anexar o PDF novamente** à mensagem (ao chegar, o texto é extraído com
   `skip-cloud/documents` server-side).
2. **Colar o texto completo da guia** diretamente na conversa.
3. **Enviar o texto em partes** (uma parte por mensagem), se for longo.

Com a fonte em mãos, a revisão compara: as 7 partes, os 3 exemplos, os 21
dias do plano e os extras — substituindo todo texto divergente pelo texto
exato do PDF, mantendo a estrutura atual (capítulos, parágrafos, registros
de reflexão, listas de comprobación com checkboxes).
