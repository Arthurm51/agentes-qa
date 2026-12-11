# Agentes QA — Analista de Regras de Negócio

Agente reaproveitável: a capacidade é escrita uma vez só e as regras ficam separadas por projeto.

## Onde fica
Este README fica na pasta do plugin: `%USERPROFILE%\.claude\skills\agentes-qa` (ex.: `C:\Users\thuur\.claude\skills\agentes-qa`).
Uma pasta em `.claude\skills` com `.claude-plugin\plugin.json` é carregada como plugin em toda sessão do Claude Code, sem instalar nada e sem marketplace (padrão oficial "skills-directory plugin").
Os arquivos ficam só neste computador. Quando o agente estiver estável, a ideia é passar para um repositório Git (versão e backup).

## Estrutura
- `.claude-plugin/plugin.json` — nome e versão do plugin
- `comum/painel.mjs` — o único programa que grava o painel (usa o Node.js); `comum/painel.md` explica os dados e os comandos
- `comum/regras-comuns.md` — regras que todos os sub-agentes seguem (papel fixo, isolamento, fontes, confirmação, aprendizado)
- `agents/` — ajudantes internos SOMENTE LEITURA, chamados pelas skills (você não os chama):
  - `analista-regras.md` — lê a base inteira e devolve os achados (usado pela analise-regras nos modos 3 e 5)
  - `conferente-documento.md` — confere o PDF atualizado pelo PO contra o que foi pedido (usado pela analise-regras no modo 11)
  - `rastreador-impacto.md` — acha tudo que referencia uma regra que mudou (usado pela skill impacto)
- `skills/prototipo/`, `skills/impacto/`, `skills/tester/`, `skills/bugs/`, `skills/personalizacao/` — os sub-agentes com comando (veja "Sub-agentes e comandos")
- `skills/analise-regras/` — a skill principal (conversa com você, grava e pede confirmações)
  - `SKILL.md` — instruções do agente
  - `aprendizados.md` — lições genéricas compartilhadas entre projetos
  - `modelos/` — fonte única dos modelos: **painel** (`painel.html`), **HTMLs do PO** (`relatorio-po.html`, das dúvidas, e `atualizacoes-po.html`, das atualizações de regras; embutidos no painel), logo provisório (`logo.svg`), **documento-guia** (`guia.html`), história, glossário, changelog, índices, `cenario.feature` e `agente-projeto.md`
- `skills/novo-projeto/` — cria um cliente novo ou atualiza a estrutura de um projeto (`/agentes-qa:novo-projeto`; antigo preparar-qa)
  - `SKILL.md` — instruções
  - `molde/` — o molde de projeto: `VERSAO.md` (versão atual + histórico), `estrutura.md` (o que o projeto deve ter) e `CLAUDE.md` (seção de QA)
- `_backup/` — cópia do plugin antes de mudanças grandes (a 1.3.0, anterior ao painel)
- `teste-agente/` — cenários de teste (regras, refinamento, novo-projeto), gabaritos (não mostrar ao agente) e um exemplo do relatório HTML/PDF do PO. O Claude Code não carrega nada desta pasta.

## Uso
Editar uma skill ou agente, ou ganhar um aprendizado, vale na hora para todos os projetos (numa conversa já aberta, use `/reload-plugins`).
Skill ou agente novo: basta criar o arquivo na pasta certa (`skills/<nome>/SKILL.md` ou `agents/<nome>.md`).
Os comandos levam o prefixo do plugin (`/agentes-qa:<nome da pasta da skill>`). Para conferir se carregou: `claude plugin list` no terminal, ou `/plugin` → Installed.
Sub-agente novo com comando: crie `skills/<nome>/SKILL.md` com `disable-model-invocation: true`, a linha `> Sub-agente: <nome> | <o que faz>` logo abaixo do título e a leitura de `comum/regras-comuns.md`. Ele aparece sozinho na tabela de boas-vindas e no `guia-qa.html` do novo-projeto.

## Sub-agentes e comandos
Cada comando fixa um papel na conversa: a primeira resposta diz "A partir de agora, nesta conversa, atuo como <papel> até você chamar outro comando do agentes-qa", e as mensagens seguintes continuam nesse papel. **Use uma conversa separada para cada sub-agente.** Os sub-agentes novos só rodam pelo comando (não são acionados sozinhos).

| Sub-agente | Comando | O que faz | Grava em (com sua confirmação) |
|---|---|---|---|
| Analista de regras | `/agentes-qa:analise-regras` | Regras, refinamentos, histórias, critérios de aceite, respostas do PO, atualização do documento de regras | painel (Refinamentos, Regras, Dúvidas e Atualizações de regras) e `qa/historias/` |
| Revisor de protótipo | `/agentes-qa:prototipo` | Confere prints (ou Figma, se houver conector do Figma ativo) contra regras e CAs | painel (Refinamentos, como "Revisão de protótipo", e Dúvidas) |
| Análise de impacto | `/agentes-qa:impacto` | Quando uma regra muda: histórias, CAs, cenários, bugs e decisões a rever, e a regressão | painel (na regra e em Dúvidas) |
| Gerador de cenários (Tester) | `/agentes-qa:tester` | Gherkin a partir das regras e CAs, com tags `@CEN @RN @HU-XXX-CA-0X`. Inglês por padrão; outro idioma via "Ajustes" do `qa/agente-projeto.md` | `qa/cenarios/<épico>/HU-XXX.feature` (ou `RN-XXX.feature`) e `qa/cenarios/_indice.md` |
| Analista de bugs | `/agentes-qa:bugs` | Triagem: liga à regra/CA, classifica a origem (implementação, regra → dúvida, divergência CA × regra), severidade e prioridade, checa duplicado, registro pronto para o board e cenário de regressão | painel (Bugs) e cenários |
| Personalização | `/agentes-qa:personalizacao` | Muda as cores de fundo, de texto e das caixas do painel (RGB ou HEX) e troca o logo, que começa como uma câmera cinza | aparência do painel e `qa/logo.*` |

Nenhum sub-agente altera regra: mudança de regra é sempre com a analise-regras (modo 2, com fonte).

## Boas-vindas
Ao criar um projeto novo, o `/agentes-qa:novo-projeto` mostra, depois do resumo: os dados do projeto (com o que ficou `[a preencher]`), como o agente funciona, a tabela de sub-agentes (montada na hora a partir das skills do plugin) e a recomendação de usar conversas separadas por sub-agente. No modo atualizar, não aparece.

## Novo projeto
1. Abra (ou crie) a pasta do projeto no Claude Code. **Não** abra a pasta do plugin.
2. Digite `/agentes-qa:novo-projeto` (ou "prepare este projeto para QA").
3. Responda no modal (nome, domínio, atores, glossário, histórias e protótipos). Cada pergunta explica o que é e dá um exemplo; use "Outro" para digitar. "Ainda não sei" vira `[a preencher]`, e o modal volta ao chamar o comando de novo.
4. Confira a prévia e confirme no modal. A skill cria `CLAUDE.md` (ou acrescenta uma seção, se já existir) e a pasta `qa/` (molde v11: histórias, cenários, glossário e o painel), gera o `guia-qa.html` na raiz (passo a passo, tudo o que cada sub-agente faz com pedidos prontos, painel, trabalho com o PO e boas práticas; todo comando o mantém atualizado) e mostra as boas-vindas.

## Atualizar projeto existente
Quando o molde mudar (a versão fica em `skills/novo-projeto/molde/VERSAO.md`), o agente avisa que o projeto está desatualizado.
1. Abra o projeto no Claude Code e digite `/agentes-qa:novo-projeto` (ou "atualize a estrutura de QA deste projeto").
2. A skill mostra o que falta (arquivos, pastas, colunas, linhas do `CLAUDE.md`) e propõe **só acréscimos**.
   Colunas com nome diferente do molde aparecem como **divergência** para você decidir; nada é renomeado nem apagado.
3. Confirme. Antes de alterar uma tabela, a skill faz backup dela em `qa/historico/backup-AAAA-MM-DD/`.
4. Se já estiver em dia, a resposta é "Nada a atualizar".

**Ao mudar o molde** (estrutura, seção do `CLAUDE.md` ou as tabelas em `skills/analise-regras/modelos/`), incremente a versão em `VERSAO.md` e descreva a mudança no histórico.

## Arquivo do agente por projeto (`qa/agente-projeto.md`)
Cada projeto tem o seu (criado pelo `/agentes-qa:novo-projeto` a partir do molde v5; projetos antigos ganham o arquivo no modo atualizar). Duas seções, linhas no formato `- [AAAA-MM-DD] ...`:
- **Ajustes** — mudanças no comportamento do agente só neste projeto (ex.: "Gherkin em PT-BR").
- **Lições** — padrões de análise que valem só para este cliente.

O agente (skill e subagente `analista-regras`) lê esse arquivo no início de toda análise, junto com o `aprendizados.md` global. **Em conflito, vale o do projeto.** O novo-projeto nunca sobrescreve esse arquivo.

## Glossário do projeto (`qa/glossario.md`)
É **por projeto**, nunca global: o mesmo termo pode ter sentidos diferentes em clientes diferentes. Tabela `Termo | Significado | Sinônimos / como aparece nos documentos | Fonte | Data`.
- Começa com os termos da pergunta 4 do `/agentes-qa:novo-projeto` (no modo atualizar, oferece copiar os termos que já estavam no `CLAUDE.md`).
- Todos os agentes leem o glossário e, antes de dizer "não encontrei", buscam também pelos sinônimos (ex.: "reembolso" acha a regra de "estorno").
- Cresce com o trabalho: termo novo ou sinônimo encontrado → o agente propõe a linha e grava com sua aprovação. Termo com dois sentidos → vira dúvida, não entra até ser respondido.

## Ref. do cliente (numeração original)
O agente divide os documentos em regras `RN-XXX` do jeito que achar melhor, mas toda regra do painel registra a **Ref. do cliente**: a numeração original (ex.: 4.2.1), o arquivo e a página. Se uma regra do cliente virar várias RN, todas citam a mesma Ref. Assim dá para perguntar "o que diz a 4.2.1?" e conferir no documento original.

## Global × projeto
Toda lição ou melhoria que o agente sugerir vem classificada:
- **Global** — vale para qualquer cliente E pode ser escrita sem nenhum dado de cliente (nome, valor, regra real).
- **Projeto** — depende do domínio, padrão ou preferência do cliente, ou não dá para escrever sem dado real.
- Na dúvida → **Projeto**.

**Para onde vai cada classificação (lição ou melhoria):**
- **Global** → o projeto **nunca altera o plugin**. O agente entrega um prompt genérico; você cola na conversa de manutenção do plugin (aberta na pasta do plugin), e a mudança é feita lá.
- **Projeto** → o agente mostra a linha, pede sua aprovação e grava em `qa/agente-projeto.md`.

**Promoção:** se uma lição de projeto parecer já existir em outro projeto, ou você disser que ela se repetiu, o agente sugere promovê-la ao global: entrega o prompt com a lição reescrita de forma genérica.

## Lição × melhoria
- **Lição** = padrão de análise de regras ("quando aparecer X, perguntar Y").
  - Global → prompt para a manutenção do plugin (vira linha do `aprendizados.md` lá). Projeto → "Lições" de `qa/agente-projeto.md`, com sua aprovação.
- **Melhoria** = mudança no comportamento do próprio agente (formato, idioma, regra que ele quebrou, passo que faltou).
  - Só aparece quando você corrige algo ou o agente nota que falhou em uma regra dele — não em toda resposta.
  - Vem no fim da resposta, na seção **"Melhoria sugerida"**: o que aconteceu, Global ou Projeto e, conforme o caso, o prompt pronto (Global) ou a linha do ajuste pedindo aprovação (Projeto → "Ajustes" de `qa/agente-projeto.md`).
- Toda sugestão de lição ou melhoria vem com uma explicação fora do prompt: um exemplo simples do que pode dar errado sem ela e como o agente percebeu.

## Ciclo do projeto: regras → refinamento → histórias
1. **Início:** cadastre todas as regras do produto ("Cadastre as regras deste documento e analise a base completa").
2. **A cada refinamento:** mande o pacote (ata + histórias). O agente:
   1. registra o refinamento no painel, com sua autorização. Opinião ou "ficou de avaliar" vira **pendência**, nunca decisão; decisão de negócio que falta vira dúvida para o PO, nunca pergunta para você;
   2. guarda as histórias em `qa/historias/` (com os critérios de aceite numerados CA-01, CA-02...) e atualiza a rastreabilidade história ↔ regras;
   3. confere **cada critério de aceite** contra as regras: coerente, divergente, sem regra ou não testável;
   4. classifica cada divergência:
      - **Mudança confirmada** (há decisão do refinamento ou resposta do PO) → propõe alterar a regra, citando a fonte;
      - **Divergência sem respaldo** → **não altera a regra**, cria uma dúvida Alta e marca a história como "Com divergência pendente";
      - **Erro na história** → sugere corrigir o critério;
   5. leva dúvidas e propostas da rodada para o painel, sem gerar arquivos;
   6. só altera regras depois da sua confirmação, registrando a fonte (ex.: `REF 2026-12-15-cancelamento D-01`).

**Regra de ouro:** nenhuma regra muda só porque uma história ou um critério de aceite diz algo diferente.

## Como usar (exemplos de pedidos no Claude Code)
- "Segue o pacote do refinamento: <ata> + histórias HU-12, HU-13 e HU-14."
- "Registre o refinamento de hoje: <ata ou anotações>"
- "Guarde a história HU-12: <descrição e critérios>"
- "Confira os critérios da HU-12."
- "/agentes-qa:novo-projeto" — cria ou atualiza a estrutura do projeto
- "Cadastre esta regra: ..."
- "A RN-004 mudou para: ... Analise o impacto."
- "Analise a história HU-12 contra as regras."
- "A regra de cancelamento permite estorno parcial?"
- "Revise toda a base de regras."
- "O PO respondeu a dúvida 4a: ... Atualize a regra."
- "Monte a pauta do próximo refinamento."
- "O PO respondeu, importe o arquivo respostas-duvidas-em-aberto-loja-exemplo-2026-12-09.json."

## Painel do projeto (`painel-qa.html`)
Fica na raiz do projeto e abre com dois cliques, sem internet. Tem 6 abas: **Refinamentos**, **Regras de negócio**, **Bugs** (Em aberto e Concluídos), **Dúvidas em aberto**, **Atualizações de regras** e **Sobre o projeto** (os dados informados no início e o glossário). Clicar em um número de regra abre o texto dela.
- **Filtro por funcionalidade** nas abas Regras e Dúvidas e no arquivo do PO: marque uma ou mais (ex.: Busca + Favoritos) para ver só o que tem todas. O agente classifica cada regra com sua confirmação; as dúvidas herdam das regras.
- Todo comando do agentes-qa cria o painel se ele não existir. Nenhuma tarefa gera mais `.md`, `.html` ou `.pdf`.
- O conteúdo fica em `qa/dados.js`; o HTML só mostra. Se mover o painel, leve a pasta `qa/` junto.
- **Não edite o `dados.js` à mão:** peça ao agente. O script valida, grava só o que mudou e guarda as 30 últimas cópias em `qa/historico/painel-backup/`.
- Para ver uma mudança com o painel já aberto, atualize a página (F5).

### Dúvidas para o PO
1. Na aba "Dúvidas em aberto", clique em **Baixar HTML para o PO**. O arquivo leva todas as dúvidas em aberto, as propostas de alteração pendentes e o texto das regras citadas (sem notas internas).
2. O PO responde, clica em "Exportar respostas" e te envia o `.json`. Se quiser PDF, o arquivo tem o botão "Imprimir / Salvar PDF".
3. Você entrega o `.json` (ou as respostas em texto) à analise-regras. Depois da sua confirmação, as respondidas saem da aba. Elas continuam guardadas nos dados, como fonte da mudança da regra.

### Atualizações de regras (o documento do PO)
Garante que a resposta do PO chegue ao documento oficial (Confluence, Jira, PDF).
1. Ao importar as respostas, a regra muda no painel com a sua confirmação, e o que falta no documento entra na aba **Atualizações de regras**.
2. Clique em **Baixar HTML para o PO** nessa aba. O PO altera o documento, marca o que fez, anexa o PDF atualizado e exporta um `.json`, com o PDF dentro.
3. Entregue o `.json` à analise-regras. Ela confere se cada alteração está no PDF, se algo mudou sem ter sido pedido e se há conflito com outras regras.
4. Tudo certo: com a sua confirmação, o PDF novo substitui o antigo, que vai para `qa/historico/documentos/`. Faltou algo: a alteração continua na aba, com "o que faltou".

## Checkpoints
1. Teste: cadastre 2 regras que conflitam e peça "analise as regras". Ele deve apontar o conflito citando as fontes.
2. Isolamento: no projeto Futebol, pergunte por uma regra de Seguros. A resposta certa é "não encontrei na base deste projeto".
3. Painel e PO: na aba "Dúvidas em aberto", baixe o HTML, clique em uma RN (abre o modal), responda 2 itens, exporte o .json e importe com o modo 6. As 2 dúvidas devem sair da aba.
4. Estrutura: numa pasta vazia, `/agentes-qa:novo-projeto` cria tudo; num projeto em dia, responde "Nada a atualizar".
5. Refinamento: rode o cenário `teste-agente/cenario-refinamento/` (veja o gabarito depois).
6. Agente: num projeto com regras, peça "Revise toda a base de regras". A conversa deve delegar a leitura ao `agentes-qa:analista-regras` e depois pedir confirmação e gravar no painel, sem criar arquivos.
7. Por projeto: grave em "Ajustes" de `qa/agente-projeto.md` algo que contraria o global (ex.: idioma das condições de teste). A análise seguinte deve seguir o ajuste do projeto. Corrija uma resposta do agente: ele deve trazer "Melhoria sugerida" classificada — Global com prompt pronto, Projeto pedindo aprovação — e nunca alterar arquivos do plugin.

8. Sub-agentes: cada comando abre com a frase de papel fixo, segue o papel nas mensagens seguintes e, se você pedir algo de outro papel, indica o comando certo em vez de trocar sozinho.
9. Glossário e Ref. do cliente: cadastre regras de um PDF numerado; cada regra do painel traz a Ref. do cliente. Pergunte por um sinônimo que está no glossário: o agente acha a regra. Use um termo novo: ele propõe a linha do glossário.

## Cuidado
Antes de usar regras reais de cliente, confirme a política de IA da empresa. Se houver restrição, anonimize nomes e valores.
