# Estrutura do projeto QA (molde)

Caminhos relativos à pasta do projeto aberto. "Origem" diz de onde vem o conteúdo inicial.
`<analise-regras>` = `${CLAUDE_PLUGIN_ROOT}/skills/analise-regras` (pasta da skill do agente, dentro do plugin agentes-qa).
`<esta skill>` = pasta da skill novo-projeto.

| Caminho no projeto | Tipo | Origem | Desde |
|--------------------|------|--------|-------|
| `CLAUDE.md` | seção | `<esta skill>/molde/CLAUDE.md` (seção "Análise de regras (QA)") | v1 |
| `qa/` | pasta | — | v1 |
| `qa/historico/` | pasta | — | v1 |
| `qa/historico/changelog.md` | tabela | `<analise-regras>/modelos/changelog.md` | v1 |
| `qa/historias/` | pasta | — | v3 |
| `qa/historias/_indice.md` | tabela | `<analise-regras>/modelos/historias-indice.md` (a tabela principal é a primeira do arquivo) | v3 |
| `qa/versao-molde.md` | gerado | criado pela skill novo-projeto | v2 |
| `qa/agente-projeto.md` | arquivo | `<analise-regras>/modelos/agente-projeto.md` | v5 |
| `qa/cenarios/` | pasta | — | v6 |
| `qa/cenarios/_indice.md` | tabela | `<analise-regras>/modelos/cenarios-indice.md` | v6 |
| `qa/cenarios/<épico>/` | livre | criada pelo tester, uma por épico, com os `.feature` | v10 |
| `qa/glossario.md` | tabela | `<analise-regras>/modelos/glossario.md` | v7 |
| `painel-qa.html` | painel | `comum/painel.mjs` | v8 |
| `qa/dados.js` | painel | `comum/painel.mjs` (regras, refinamentos, bugs, dúvidas, propostas e atualizações de regras) | v8 |
| `qa/documentos/` | livre | criada pelo script, com os PDFs atualizados pelo PO | v11 |
| `guia-qa.html` | guia | `comum/painel.mjs guia` (modelo em `<analise-regras>/modelos/guia.html`) | v9 |

Tipos:
- pasta: deve existir (pode estar vazia).
- tabela: arquivo markdown cuja tabela principal deve ter as mesmas colunas, na mesma ordem, da tabela do arquivo de origem.
- seção: as linhas-chave da seção (o texto antes de ":") devem existir no arquivo do projeto.
- gerado: criado com o formato descrito na skill novo-projeto.
- arquivo: copiado da origem só se estiver ausente. Se já existir, nunca é comparado, alterado nem sobrescrito (o conteúdo é do projeto).
- painel: criado só pelo script `comum/painel.mjs`, nunca à mão. O `painel-qa.html` pode ser atualizado pelo script; o `qa/dados.js` nunca é recriado se já existir.
- guia: criado e atualizado só pelo script, nunca à mão. O `iniciar` (primeira ação de todo comando) refaz um guia já existente quando o modelo muda.
- livre: criado durante o trabalho; não é criado pelo novo-projeto e a ausência não é pendência. No modo ATUALIZAR, os `.feature` soltos em `qa/cenarios/` são propostos para a pasta do épico.
