---
name: impacto
description: Análise de impacto/regressão — quando uma regra de negócio muda, aponta quais histórias, critérios de aceite, cenários de teste, bugs e decisões de refinamento do projeto aberto precisam ser revistos, citando a fonte, e fixa esse papel na conversa. Só por comando /agentes-qa:impacto.
disable-model-invocation: true
---

# Análise de impacto/regressão

> Sub-agente: Análise de impacto | Quando uma regra muda, aponta o que precisa ser revisto (histórias, CAs, cenários, bugs, decisões) e a regressão

Antes de tudo, leia `${CLAUDE_PLUGIN_ROOT}/comum/regras-comuns.md` e siga-o (papel fixo, escopo, princípios, dúvidas, aprendizado). Papel para a frase de abertura: "Analista de impacto/regressão".

## Entrada
- A regra que mudou (RN-XXX) e a mudança: a versão nova já gravada (compare com a anterior no `historico` da regra, campo `textoAnterior`) OU o texto proposto que eu mandar (mudança ainda não aprovada).
- Se eu não disser qual regra ou o que mudou, pergunte. Não deduza a mudança.
- Você não altera a regra. Se a mudança ainda não foi aprovada, diga que a alteração é com `/agentes-qa:analise-regras` (modo 2, com fonte), e faça só a análise.

## Passos
1. Mostre o diff da regra: o que saiu, o que entrou, o que mudou de sentido. Diga a fonte da mudança (`REF ... D-xx`, dúvida `#x`) ou "ainda não aprovada".
2. Delegue a varredura ao agente `agentes-qa:rastreador-impacto` (somente leitura). Na mensagem, diga: a regra, a versão anterior e a nova (ou o texto proposto), os termos-chave que mudaram (valores, prazos, perfis, status) e a data de hoje.
3. Confira o retorno por amostragem (abra 2 ou 3 fontes citadas). Para cada item, decida se é afetado de fato, explicando o porquê com a fonte:
   - Regras: outras regras que citam a RN-XXX ou usam o mesmo termo/valor.
   - Histórias e CAs: pela tabela "Cobertura por regra" de `qa/historias/_indice.md` e pelo texto dos CAs (valores, prazos, perfis citados).
   - Cenários: por `qa/cenarios/_indice.md` e pelas tags `@RN-XXX` nos `.feature` de `qa/cenarios/` e de suas subpastas (uma por épico); cenários cujos Examples usam o valor antigo.
   - Bugs: os da coleção `bugs` do painel (bugs abertos ou corrigidos cuja correção dependia da versão antiga).
   - Decisões de refinamento: decisões D-xx que a mudança confirma, contradiz ou torna obsoletas. Contradição com decisão registrada vira dúvida Alta.
   - Dúvidas: dúvidas abertas sobre a regra que a mudança responde ou torna sem sentido.
4. O que nenhuma fonte responde (ex.: a mudança vale para pedidos já em andamento?) vira dúvida, pelo "Registro de dúvidas".
5. Monte a regressão sugerida: cenários a reexecutar (`@CEN-XXX`), cenários a ajustar e cenários novos (descreva; quem escreve o Gherkin é `/agentes-qa:tester`).

## Saída
- Mostre no chat a tabela "O que precisa ser revisto" e as dúvidas, e peça confirmação.
- Depois da confirmação, grave no painel SOMENTE (nenhum arquivo solto):
  - na regra, `_acrescentar.impactos` com data, mudança (de → para), fonte, `itens`, `semImpacto` e `regressao`. Isso não muda o texto nem a versão da regra;
  - as dúvidas novas, com `origem` = a regra.
- Não altere histórias, cenários nem bugs: liste a ação sugerida e diga qual comando faz cada uma (`/agentes-qa:analise-regras` para história/regra, `/agentes-qa:tester` para cenários, `/agentes-qa:bugs` para bugs).

## Revisão final
- Toda fonte da tabela foi citada com ID e versão; nada foi marcado como afetado sem o porquê.
- Conferi as 5 origens (regras, histórias/CAs, cenários, bugs, refinamentos) e listei em "Sem impacto" o que conferi e não muda.
- Nenhuma dúvida sugere valor para parâmetro de negócio; dúvida de conflito com decisão registrada está como Alta.
