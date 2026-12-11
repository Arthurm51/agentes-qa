# Painel do projeto (`painel-qa.html` + `qa/dados.js`)

- `qa/dados.js` é a ÚNICA fonte de regras, refinamentos, bugs, dúvidas, propostas de alteração e atualizações de regras.
- `painel-qa.html` (raiz do projeto) é fixo: só mostra o `dados.js`, em 6 abas (Refinamentos, Regras de negócio, Bugs, Dúvidas em aberto, Atualizações de regras, Sobre o projeto).
- A aba "Sobre o projeto" é uma cópia do `CLAUDE.md` (seção "Análise de regras (QA)") e do `qa/glossario.md`, refeita pelo script. Para mudar esses dados, altere os arquivos de origem (com minha confirmação) e rode `iniciar`.
- **Nunca** edite esses dois arquivos com Write, Edit ou shell. Só o script `painel.mjs` (nesta pasta) grava: ele valida, faz cópia em `qa/historico/painel-backup/` e altera só o item enviado.
- **Nunca** gere `.md`, `.html` ou `.pdf` com o resultado de uma tarefa: o resultado vai para o painel. Continuam como arquivos: `qa/historias/`, `qa/cenarios/`, `qa/glossario.md`, `qa/agente-projeto.md`, `qa/versao-molde.md` e `qa/historico/changelog.md`.

## Comandos
Rode na raiz do projeto: `node "<plugin>/comum/painel.mjs" <comando>` (`<plugin>` = pasta acima desta; se não estiver na raiz, acrescente `--projeto "<raiz>"`).

| Comando | Para quê |
|---|---|
| `iniciar` | Cria o painel se não existir; se existir, só atualiza o layout, sem tocar nos dados |
| `ler indice` | Contagem, próximos IDs livres e uma linha por item |
| `ler regras` / `ler RN-003` / `ler duvidas 4a` | Conteúdo completo de uma coleção ou de itens |
| `buscar termo1 termo2` | Procura em tudo, sem diferenciar acento (use também os sinônimos do glossário) |
| `gravar qa/.painel-entrada.json` | Grava os itens (com `--simular`, só mostra o antes → depois) |
| `receber "<arquivo.json>"` | Lê o arquivo de atualizações exportado pelo PO: salva os PDFs e mostra as respostas (só a analise-regras usa) |
| `trocar-pdf "<documento>" "<pdf novo>"` | Troca o PDF antigo e conclui as atualizações, se todas estiverem Atendidas (aceita `--simular`; só a analise-regras usa) |
| `personalizar` | Muda as cores e o logo do painel (só o sub-agente `/agentes-qa:personalizacao` usa) |
| `guia` | Cria ou atualiza o `guia-qa.html` na raiz (só o novo-projeto usa) |
| `migrar` | Importa os `.md` antigos (`--simular` antes; `--mover` depois de conferir) |
| `validar` | Confere o `dados.js` |

## Início (primeira ação de todo comando do agentes-qa)
Rode `iniciar`. Se ele disser que o projeto está no formato antigo, rode `migrar --simular`, me mostre o resultado com os avisos e peça confirmação. Depois do sim: `migrar`, confira os avisos comigo e só então `migrar --mover`.

## Gravar
1. Mostre no chat o que vai gravar e espere minha confirmação (`--simular` ajuda a montar o antes → depois).
2. Com a ferramenta Write, crie `qa/.painel-<algo>.json` **só com os itens novos ou alterados**. O script apaga esse arquivo depois de gravar.
3. Rode `gravar`. Se der ERRO, nada foi gravado: corrija e rode de novo. Nunca contorne editando o `dados.js`.

```json
{
  "regras": [
    {"_novo": true, "id": "RN-003", "titulo": "...", "status": "Rascunho", "fonte": "...", "refCliente": "4.2.1 — regras.pdf p. 12", "funcionalidades": ["Busca", "Favoritos"], "descricao": "..."},
    {"id": "RN-001", "versao": 2, "descricao": "...", "condicoes": "...", "_acrescentar": {"historico": [{"mudanca": "...", "fonte": "REF 2026-12-15-cancelamento D-01"}]}}
  ],
  "duvidas": [{"_novo": true, "id": "4a", "prioridade": "Alta", "tipo": "Lacuna", "origem": "RN-003", "achado": "...", "pergunta": "..."}]
}
```

- **Item novo:** `"_novo": true`. Use o próximo ID de `ler indice`, porque outros itens vão citá-lo. Se outra conversa já usou o ID, o script recusa e diz o próximo.
- **Item existente:** mande só o `id` e os campos que mudam. Campo de lista enviado **substitui** a lista inteira; para somar, use `_acrescentar` (obrigatório em `historico`, `impactos` e `conferencias`).
- **Texto da regra** (`descricao`, `condicoes`): exige `versao` maior e `_acrescentar.historico` com `mudanca` e `fonte`. O script guarda o texto anterior. Se a mudança atinge os dois campos, mande os dois.
- **Nada é excluído:** muda-se o `status` (regra Obsoleta, dúvida Descartada, bug Descartado). Número usado não volta.

## Campos (★ obrigatório; o script recusa campo desconhecido)
| Coleção | ID | Campos |
|---|---|---|
| `refinamentos` | `REF AAAA-MM-DD-assunto` ou `PROT AAAA-MM-DD-tela` | ★tipo (Refinamento, Revisão de protótipo), ★data, ★assunto, origem, participantes[], resumo[], decisoes[{id, decisao, regras, historias, quem}], pendencias[{id, assunto, responsavel, obs}], respondidas[{id, resposta, quem}], conflitos[], achados[{tipo, severidade, onde, texto}], cobertura[{tela, historia, regras, situacao}], notas |
| `regras` | `RN-001` | ★titulo, funcionalidades[], ★versao (número; 1 se novo), ★status (Rascunho, Validada, Obsoleta), ★fonte, ★refCliente (ou `—`), ★descricao, condicoes, relacionadas[], condicoesTeste[], achados[{data, tipo, severidade, texto}], impactos[{data, mudanca, fonte, itens[{item, tipo, onde, motivo, acao}], semImpacto[], regressao[]}], historico[{versao, data, mudanca, fonte}], notas |
| `bugs` | `BUG-001` | ★titulo, ★status (Rascunho, Registrado no board, Corrigido, Fechado, Descartado), ★severidade, ★prioridade, ★atual, ★esperado, data, board, criterioSeveridade, criterioPrioridade, origem, regra, historia, duplicados, passos[], ambiente, evidencias, cenario, historico[{data, texto}], notas. Fechado e Descartado aparecem em "Concluídos" |
| `duvidas` | `1`, `4a`, `4b` | ★prioridade (Alta, Média, Baixa), ★tipo, ★origem, ★achado (contexto), ★pergunta, ★status (Aberta, Respondida, Descartada), funcionalidades[], data, onde, historia, paraQuem, resposta |
| `propostas` | `ALT-1` | ★regra, ★origem, ★de, ★para, ★fonte, ★status (Pendente, Aplicada, Rejeitada), data, historia, obs |
| `atualizacoes` | `AT-1` | ★regra (uma ou mais RN), ★documento, ★onde, ★atual, ★alterar, ★pronto, ★fonte, ★status (Pendente, Atendida, Concluída, Cancelada), data, faltou, conferencias[{data, arquivo, resultado, pagina, texto}], notas. Veja a seção "Atualizações de regras" de `skills/analise-regras/SKILL.md` |

- **`origem` da dúvida** diz de onde ela veio: `RN-003`, `REF 2026-12-15-cancelamento`, `PROT ...`, `BUG-002` ou `HU-12 CA-03`. Se for RN, BUG, REF ou PROT, o item precisa existir no painel (pode ir na mesma gravação).
- **`funcionalidades`** (ex.: `["Busca", "Favoritos"]`) alimenta o filtro das abas Regras e Dúvidas e do arquivo do PO. Siga a seção "Funcionalidades" de `skills/analise-regras/SKILL.md`. Mudar esse campo não exige versão nova da regra.
- **Citar regra:** escreva `RN-003` ou `RN-003 v2` no texto. O painel transforma em link que abre o modal, no painel e no arquivo do PO.
- **Textos internos:** `descricao` e `condicoes` de regra citada vão para o PO. Observação interna do QA fica em `notas`, que não vai.

## Dúvidas e PO
- O botão "Baixar HTML para o PO" leva TODAS as dúvidas Abertas e as propostas Pendentes. Você não gera esse arquivo: diga para eu clicar no botão.
- Dúvida respondida: grave `status` Respondida (ou Descartada) e `resposta` com a fonte. Ela sai da aba e continua nos dados, porque justifica a mudança da regra.
