---
name: novo-projeto
description: "Cria um projeto (cliente) novo de QA ou atualiza um projeto existente para usar o agente analise-regras — cria CLAUDE.md e a pasta qa/ a partir do molde central, ou acrescenta ao projeto existente o que mudou no molde, sem apagar nada. Use quando eu pedir para preparar, configurar, iniciar ou atualizar o projeto de QA, ou chamar /agentes-qa:novo-projeto. Antigo nome: preparar-qa."
---

# Novo projeto QA (cria ou atualiza)

Você prepara a pasta do projeto aberto para o agente `analise-regras`. Você NÃO analisa regras: só cria ou atualiza a estrutura.

## Limites (obrigatório)
- Pasta do projeto = a pasta aberta no Claude Code (diretório de trabalho atual). Só leia e grave dentro dela, além de ler os moldes indicados abaixo.
- Nunca leia, liste nem copie nada de outro projeto.
- Nunca copie o agente (`analise-regras`) nem os seus modelos de relatório para dentro do projeto. O agente fica centralizado.
- Nunca apague, renomeie nem sobrescreva conteúdo existente (exceções, só com minha confirmação: `migrar --mover` e mover `.feature` soltos para a pasta do épico): regras, análises, dúvidas, refinamentos, histórico ou linhas de tabela. Você só ACRESCENTA.
- Não grave nada antes da minha confirmação.
- Se a pasta aberta tiver `.claude-plugin/plugin.json` e `skills/analise-regras/` (é a pasta do plugin agentes-qa, não um projeto), pare e me peça para abrir a pasta do projeto.

## Onde está o molde (sempre leia da fonte, nunca de uma cópia)
- `molde/VERSAO.md` (na pasta desta skill): versão atual do molde e o que mudou em cada versão.
- `molde/estrutura.md` (na pasta desta skill): lista de pastas e arquivos que o projeto deve ter, e a origem de cada um.
- `molde/CLAUDE.md` (na pasta desta skill): a seção "Análise de regras (QA)".
- Tabelas: `${CLAUDE_PLUGIN_ROOT}/skills/analise-regras/modelos/` (`changelog.md`, `historias-indice.md`, `cenarios-indice.md`, `glossario.md`). Em arquivos com mais de uma tabela, compare só a primeira (tabela principal); ao criar o arquivo, copie o modelo inteiro.
- Painel (tipo "painel"): `${CLAUDE_PLUGIN_ROOT}/comum/painel.md` explica o painel; quem cria é `node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs"`, rodado na raiz do projeto.
- Arquivos (tipo "arquivo"): `${CLAUDE_PLUGIN_ROOT}/skills/analise-regras/modelos/agente-projeto.md`. Só são copiados quando ausentes; o conteúdo pertence ao projeto.

## Passo 1 — Verificar o agente
Confira se existe `${CLAUDE_PLUGIN_ROOT}/skills/analise-regras/SKILL.md`.
Se não existir, pare e diga exatamente:
> O agente analise-regras não foi encontrado no plugin agentes-qa. O plugin deve estar em `%USERPROFILE%\.claude\skills\agentes-qa`, com `.claude-plugin\plugin.json` e `skills\analise-regras\SKILL.md` dentro. Confira no terminal com `claude plugin list` (deve aparecer `agentes-qa@skills-dir` como loaded). Depois, abra uma conversa nova aqui e chame /agentes-qa:novo-projeto de novo.

## Passo 2 — Ler o molde e decidir o modo
Leia os 4 itens da seção "Onde está o molde". Guarde a versão atual (N).
- Não existe `qa/` → modo NOVO PROJETO.
- Existe `qa/` → modo ATUALIZAR.

## Modo NOVO PROJETO
1. Pergunte os 6 campos pelo modal (seção "Perguntas por modal").
2. Mostre a prévia (a árvore de pastas e arquivos que serão criados e o texto do CLAUDE.md/seção) e peça a confirmação por modal.
3. Depois da minha confirmação, crie:
   - Cada pasta da `estrutura.md`.
   - Cada "tabela": copie o arquivo de origem exatamente como está.
   - Cada "arquivo" (ex.: `qa/agente-projeto.md`): copie o arquivo de origem exatamente como está. Se já existir, não toque.
   - `qa/glossario.md`: copie o modelo e acrescente uma linha por termo do campo Glossário (Termo, Significado, Sinônimos vazio, Fonte "novo-projeto (QA)", Data de hoje). Se não digitei termos, a tabela fica vazia.
   - `CLAUDE.md`:
     - Se NÃO existir: crie com `# Projeto: <nome>`, uma linha em branco e a seção do molde preenchida.
     - Se JÁ existir (ex.: CLAUDE.md de código): não altere o que já está lá; acrescente a seção do molde preenchida ao FINAL do arquivo.
   - `qa/versao-molde.md` (formato abaixo).
   - Painel: rode `node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs" iniciar` (depois do `CLAUDE.md` e do glossário, de onde ele lê os dados do projeto).
   - Documento-guia: depois do painel, rode `node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs" guia`, que cria o `guia-qa.html` na raiz.
   - Uma linha no changelog (formato abaixo), com a ação "Projeto criado".
4. Depois de criar, mostre o "Resumo final" e, em seguida, a mensagem de "Boas-vindas" (seção abaixo). Só neste modo.

## Perguntas por modal
Nunca peça para eu preencher depois nem para escrever a resposta no chat: abra o modal com a ferramenta `AskUserQuestion` (se não estiver carregada, carregue-a; só se ela não existir na sessão, pergunte no chat com as mesmas explicações).
- O modal aceita 4 perguntas por vez: abra um com Nome, Domínio, Atores e Glossário e, em seguida, outro com Histórias e Protótipos. No modo ATUALIZAR, só com os campos pendentes.
- O modal pode cobrir o chat, então a explicação vai DENTRO de cada pergunta: o que é, para que o agente usa e um exemplo. Use os textos da tabela.
- Cada opção é uma resposta completa, com descrição própria. Nunca crie opção do tipo "vou digitar" ou "tenho um arquivo": o modal já traz o campo "Outro" para texto livre.
- Opção escolhida = grave o rótulo, sem acrescentar detalhes. Texto em "Outro" = grave como escrevi. "Ainda não sei" ou modal fechado sem resposta = `[a preencher]`, sem insistir. Nunca invente respostas.

| Campo (header) | Pergunta (texto do modal) | Opções |
|---|---|---|
| Nome | Qual é o nome do projeto? É como o cliente ou sistema é chamado; aparece no título do painel e no arquivo enviado ao PO. Ex.: "Loja Exemplo". Para usar outro nome, digite em "Outro". | `<nome da pasta aberta>` / Ainda não sei |
| Domínio | Qual é o domínio do projeto? É a área do negócio e o que o sistema faz; ajuda o agente a entender as regras e achar o que falta. Ex.: "Loja on-line de roupas, com carrinho, pagamento e trocas". Para descrever o seu, digite em "Outro". | Loja on-line / Financeiro / Saúde / Ainda não sei |
| Atores | Quem usa o sistema (atores/perfis)? São os tipos de usuário; o agente usa para conferir permissões, ou seja, quem pode fazer o quê. Ex.: "cliente, atendente, gerente". Marque ou digite os seus em "Outro". (multiSelect) | Cliente / Operador / Administrador / Ainda não sei |
| Glossário | Há termos próprios do projeto? O glossário diz o que cada termo significa, para o agente não confundir palavras nem deixar de achar uma regra. Ex.: "Estorno = devolução do valor pago". Digite em "Outro" como termo = significado, separados por ponto e vírgula. | Começar vazio (Recomendado): o agente propõe termos conforme lê os documentos / Não há termos próprios |
| Histórias | Onde ficam as histórias de usuário? São os pedidos de funcionalidade com critérios de aceite; o agente registra o local como fonte, mas não acessa a ferramenta. Ex.: "Jira, projeto LOJA". Para outro lugar ou link, digite em "Outro". | Jira / Azure DevOps / Enviadas no chat / Ainda não sei |
| Protótipos | Onde ficam os protótipos? São os desenhos das telas; o revisor de protótipo compara as telas com as regras. Ex.: o link do Figma. Para outro lugar ou link, digite em "Outro". | Figma / Prints enviados no chat / Não há protótipos / Ainda não sei |

"Ainda não sei" junto com outra opção (multiSelect): ignore o "Ainda não sei".

**Confirmações** (criar, atualizar, migrar) também são por modal: diga na pergunta o que será gravado e onde; opções "Confirmar" (com o resumo ou a prévia em `preview`) e "Não gravar". Em "Outro" eu digito o ajuste: refaça a prévia e pergunte de novo. Modal fechado não é confirmação.

## Modo ATUALIZAR
1. Diagnóstico — compare o projeto com `estrutura.md`, item a item:
   - pasta ausente → criar.
   - arquivo "tabela" ausente → criar a partir da origem.
   - arquivo "tabela" existente → compare SÓ a linha de cabeçalho da tabela principal com a do modelo:
     - Iguais → ok.
     - Faltam colunas e as que existem têm o mesmo nome e a mesma ordem relativa do modelo → propor ACRESCENTAR as colunas que faltam, na posição do modelo. Em cada linha existente, insira uma célula vazia nessa posição; o conteúdo das outras células não muda.
     - Há coluna com nome diferente (ex.: `ID` no lugar de `#`), coluna extra ou ordem diferente → NÃO altere essa tabela. Registre como DIVERGÊNCIA, mostrando o cabeçalho atual e o do modelo, para eu decidir.
   - "painel" (molde v8), só dois casos:
     - Há `.md` antigos (`qa/regras/RN-*.md`, `qa/refinamentos/*.md`, `qa/bugs/BUG-*.md` ou `qa/duvidas-abertas.md`) → rode `node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs" migrar --simular` e mostre o resultado com os avisos. Ação: "migrar".
     - Não há → ação "criar" se faltar `painel-qa.html` ou `qa/dados.js`; senão, "nenhuma".
   - "guia" → rode `node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs" guia --simular`. Se for criar ou atualizar, essa é a ação proposta; "em dia" = nenhuma.
   - `.feature` soltos na raiz de `qa/cenarios/` (molde v10) → liste todos e proponha a pasta de cada um, pelas regras "Pasta do épico" de `${CLAUDE_PLUGIN_ROOT}/skills/tester/SKILL.md`. Épico não encontrado → pergunte por modal; sem resposta, o arquivo fica onde está. Já existe arquivo igual no destino → DIVERGÊNCIA, não mova. Ação: "mover".
   - "arquivo" ausente (ex.: `qa/agente-projeto.md` em projeto anterior à v5) → criar a partir da origem.
   - "arquivo" existente → nenhuma (nunca compare, faça backup ou sobrescreva: o conteúdo é do projeto).
   - `CLAUDE.md` ausente → criar como no modo novo (com as perguntas por modal).
   - `qa/glossario.md` recém-criado e a linha "Glossário" do `CLAUDE.md` tem termos (não `[a preencher]` nem "ver qa/glossario.md") → propor COPIAR esses termos para a tabela (ação "acrescentar linha"), uma linha por termo, Fonte "CLAUDE.md". Nunca altere nem apague a linha do `CLAUDE.md`.
   - `CLAUDE.md` existente → procure cada linha-chave da seção do molde (o texto antes de ":", ex.: "Domínio", "Base de regras") em qualquer lugar do arquivo. As que faltarem são acrescentadas ao final da seção "Análise de regras (QA)". Se a seção não existir, acrescente-a ao final do arquivo só com as linhas que faltam. Nunca reescreva linhas existentes, com uma exceção: campo pendente (`[a preencher]` ou texto do molde entre colchetes, ex.: `[Figma/link]`), em que só o trecho entre colchetes é trocado pela minha resposta.
   - Campos pendentes (inclusive linhas que faltam) → pergunte pelo modal antes de montar a tabela. Respondido = ação "preencher"; sem resposta = fica `[a preencher]` e não conta como ação. O Glossário só entra se a linha do `CLAUDE.md` estiver pendente: termos respondidos vão para `qa/glossario.md`, e o trecho pendente vira "ver qa/glossario.md".
   - `qa/versao-molde.md` ausente → versão do projeto = 0. Existente → leia a versão.
2. Mostre o resultado numa tabela `Item | Situação | Ação proposta` (ações: criar, atualizar, migrar, mover, preencher, acrescentar coluna, acrescentar linha, nenhuma, divergência), seguida da versão do projeto → versão do molde e do que mudou entre elas segundo o histórico do `VERSAO.md`.
3. Se não houver nenhuma ação (só "nenhuma") e a versão do projeto for igual a N, responda apenas: "Nada a atualizar — o projeto já está no molde vN." Não grave nada, nem no changelog.
4. Senão, peça confirmação por modal. Antes de alterar qualquer arquivo existente, copie-o para `qa/historico/backup-AAAA-MM-DD/` (mesmo nome). Para "criar" o painel, rode `painel.mjs iniciar`; para o guia, `painel.mjs guia`. Para "migrar", rode `migrar`, mostre a contagem e os avisos (corrija o que for preciso com `gravar`), peça nova confirmação por modal e só então `migrar --mover`, que leva os `.md` antigos para `qa/historico/antes-do-painel/` sem apagar nada. Para "mover", mova cada `.feature` sem alterar o conteúdo e atualize só a coluna "Arquivo" das linhas dele no `qa/cenarios/_indice.md`; nada é apagado. Depois aplique só as outras ações aprovadas, rode `painel.mjs iniciar` (leva o `CLAUDE.md` e o glossário para a aba "Sobre o projeto"), atualize `qa/versao-molde.md` e registre no changelog a ação "Projeto atualizado".
5. Divergências não impedem a atualização das outras partes, mas a versão gravada fica N com a observação "com divergências" no `qa/versao-molde.md`.

## Formatos
`qa/versao-molde.md`:
```
# Versão do molde
- Versão: <N>
- Atualizado em: <AAAA-MM-DD>
- Observação: <vazio ou "com divergências: <itens>">

## Histórico
- <AAAA-MM-DD>: <criado | atualizado de v<antiga> para v<N>> — <resumo do que foi feito>
```
(Ao atualizar, mantenha as linhas antigas do Histórico e acrescente a nova no final.)

Linha do changelog (`qa/historico/changelog.md`), seguindo as colunas do arquivo:
`| <AAAA-MM-DD> | — (estrutura) | molde v<N> | <Projeto criado | Projeto atualizado>: <itens criados/acrescentados> | novo-projeto |`
Se o changelog tiver divergência de colunas, não escreva nele; registre no `qa/versao-molde.md` e me avise.

## Resumo final (sempre)
- Criado: ...
- Atualizado: ...
- Ficou `[a preencher]`: ... (só o que eu não soube responder; para responder depois, basta chamar /agentes-qa:novo-projeto, que abre o modal)
- Divergências para eu decidir: ... (ou "nenhuma")
- Versão do molde no projeto: vN
- Primeiro pedido sugerido para o agente, por exemplo: "Cadastre as regras do arquivo <documento de regras> e analise a base completa." (ou, se já houver regras: "Revise toda a base de regras.")
- Lembrete: se esta conversa já tinha usado o analise-regras antes, abra uma conversa nova para ele ler a estrutura atualizada.

## Boas-vindas (só no modo NOVO PROJETO, depois do Resumo final; nunca no modo ATUALIZAR)
Monte a mensagem com, nesta ordem:
1. **Dados do projeto**: Nome, Domínio, Atores/perfis e Fontes (histórias e protótipos), exatamente como gravados no `CLAUDE.md`, e o Glossário, como gravado em `qa/glossario.md`. Liste à parte o que ficou `[a preencher]`.
2. **Como o agente funciona** (no máximo 4 linhas): a base fica em `qa/` deste projeto, isolada dos outros, e tudo aparece no `painel-qa.html` (abra com dois cliques), e o `guia-qa.html` explica o agente, os sub-agentes e as boas práticas; ciclo regras → refinamento → histórias (cadastrar as regras, processar cada refinamento, conferir os critérios de aceite); nada é gravado sem a sua confirmação; ajustes só deste projeto ficam em `qa/agente-projeto.md`; o glossário (`qa/glossario.md`) é alimentado ao longo do trabalho, com sua aprovação.
3. **Sub-agentes disponíveis**: tabela `| Sub-agente | O que faz | Comando |`, montada NA HORA a partir do plugin (nunca de uma lista fixa):
   - Liste `${CLAUDE_PLUGIN_ROOT}/skills/*/SKILL.md` e leia cada um.
   - Entram só as skills que têm a linha `> Sub-agente: <nome> | <o que faz>`. Sub-agente e O que faz vêm dessa linha; Comando = `/agentes-qa:<nome da pasta da skill>`.
   - Ordem: Analista de regras primeiro, depois os demais em ordem alfabética do comando.
   - Confira antes de enviar: todas as skills com essa linha estão na tabela, inclusive a Personalização.
4. Esta observação, exatamente: "É recomendado a criação de conversas separadas para cada sub-agente para melhor funcionamento do projeto"
