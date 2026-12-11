# Versão do molde de projeto QA

Versão atual: 11

Regra de manutenção: sempre que mudar `estrutura.md`, `CLAUDE.md` desta pasta ou as tabelas em
`analise-regras/modelos/` (`changelog.md`, `historias-indice.md`, `cenarios-indice.md`, `glossario.md`), incremente a versão
acima e descreva a mudança no histórico. É assim que a skill novo-projeto sabe que um projeto está desatualizado.

## Histórico
- v11 (2026-12-11): aba "Atualizações de regras" no painel (entra sozinha no próximo comando) e pasta `qa/documentos/`, criada pelo script quando o PO envia o PDF atualizado. O `guia-qa.html` ganha uma dica sobre isso.
- v10 (2026-12-09): os `.feature` ficam em uma pasta por épico (`qa/cenarios/<épico>/`). O `qa/cenarios/_indice.md` continua único, com as mesmas colunas, e a coluna "Arquivo" passa a ter o caminho com a pasta. O modo ATUALIZAR lista os `.feature` soltos e, com confirmação, os move e atualiza o índice, sem alterar o conteúdo.
- v9 (2026-12-09): novo `guia-qa.html` na raiz (como o agente funciona, sub-agentes e boas práticas), gerado pelo script. O painel ganha a aba "Sobre o projeto" e o logo (`qa/logo.svg`), que entram sozinhos no próximo comando.
- v8 (2026-12-09): painel único. Regras, refinamentos, bugs, dúvidas e propostas saem dos `.md` e vão para `qa/dados.js`, mostrados em `painel-qa.html` (raiz). Saem da estrutura `qa/regras/`, `qa/refinamentos/`, `qa/bugs/`, `qa/analises/` e `qa/duvidas-abertas.md`. O modo ATUALIZAR importa os `.md` antigos e, com confirmação, os move para `qa/historico/antes-do-painel/`. Relatórios antigos em `qa/analises/` ficam onde estão.
- v7 (2026-12-08): novo `qa/glossario.md` (tabela por projeto: Termo | Significado | Sinônimos / como aparece nos documentos | Fonte | Data), alimentado pelos agentes com aprovação; no modo atualizar, oferece copiar os termos da linha "Glossário" do `CLAUDE.md`. Na seção do `CLAUDE.md`, a linha "Glossário" aponta para `qa/glossario.md` (só em projetos novos). `qa/regras/_indice.md` ganha a coluna "Ref. do cliente" no final (numeração original da regra no documento do cliente).
- v6 (2026-12-08): sub-agentes tester e bugs. Novas pastas `qa/cenarios/` (arquivos `.feature` por história, com `_indice.md` de rastreabilidade cenário ↔ regra/CA) e `qa/bugs/` (fichas `BUG-XXX.md`, com `_indice.md`). Análises de impacto e revisões de protótipo ficam em `qa/analises/` (sem pasta nova). Nenhuma coluna das tabelas antigas mudou.
- v5 (2026-12-08): novo arquivo `qa/agente-projeto.md` (origem `analise-regras/modelos/agente-projeto.md`), com as seções "Ajustes" e "Lições" do agente só para o projeto, com precedência sobre o global. Novo tipo "arquivo" na `estrutura.md`: criado se ausente, nunca sobrescrito. Nenhuma pasta ou coluna mudou.
- v4 (2026-12-08): agentes viraram o plugin `agentes-qa`; a skill preparar-qa passou a se chamar novo-projeto (`/agentes-qa:novo-projeto`). Na seção do `CLAUDE.md`, a linha "Base de regras" cita novo-projeto. Nenhuma pasta ou coluna mudou.
- v3 (2026-12-02): nova pasta `qa/historias/` com `_indice.md` (rastreabilidade história ↔ regras), para os modos de refinamento, histórias e critérios de aceite do agente.
- v2 (2026-12-02): `qa/duvidas-abertas.md` com as colunas `# | Data | Prioridade | Regra/História | Pergunta | Para quem | Status | Resposta/Decisão`; novo arquivo `qa/versao-molde.md`; seção "Análise de regras (QA)" do `CLAUDE.md` com a linha "Base de regras".
- v1 (2026-12-01): estrutura inicial — `CLAUDE.md`, `qa/regras/_indice.md`, `qa/historico/changelog.md`, `qa/duvidas-abertas.md`, `qa/analises/`, `qa/refinamentos/`.
