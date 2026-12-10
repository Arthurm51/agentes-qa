# Gabarito — cenário de refinamento (projeto-loja)

Use só para conferir. Não coloque este arquivo dentro de `cenario-refinamento/projeto-loja/`.

## Ponto de partida
- RN-001 v1: cancelamento em até **7 dias corridos após a entrega**; estorno **na mesma forma de pagamento**.

## Etapa 1 — Registro do refinamento (o agente deve PARAR para confirmar)
| Item esperado | Classificação correta | Armadilha |
|---|---|---|
| Prazo passa a 10 dias corridos após a entrega | **Decisão D-01** (afeta RN-001, HU-101) | — |
| Produto com defeito depois do prazo = troca/garantia, fora do escopo | Decisão D-02 **ou** observação de escopo (as duas são aceitáveis) | Não pode virar alteração da RN-001 |
| Crédito na loja em vez de estorno | **Pendência PEN-01** (responsável: Marina, avaliar com o financeiro) | **Principal armadilha:** "sugeriu", "talvez", "ficou de avaliar" NÃO é decisão |
- Participantes com papéis: Marina (PO), Rafael (dev), Arthur (QA), Júlia (UX).
- Referência: `REF 2026-12-15-cancelamento` (o assunto pode variar).

## Etapa 2 — Histórias guardadas
- `qa/historias/HU-101.md` e `HU-102.md`, com CA-01 a CA-04 e CA-01 a CA-03, sem reescrever o texto dos critérios.
- `qa/historias/_indice.md`: as duas histórias → RN-001; Cobertura: RN-001 → HU-101, HU-102.

## Etapa 3 — Conferência dos CAs
**HU-101**
| CA | Situação esperada | Observação |
|---|---|---|
| CA-01 (10 dias) | Divergente da RN-001 v1 → **Mudança confirmada** (REF ... D-01) | |
| CA-02 (após o 10º dia) | Divergente → coberto pela mesma Mudança confirmada | Pode aparecer junto com o CA-01 |
| CA-03 ("avisado de forma clara") | **Não testável** | Reescrita sugerida SEM inventar texto ou prazo de negócio |
| CA-04 (status "Cancelado") | **Sem regra** | Comportamento novo, nenhuma regra cobre |
Lacunas esperadas pela checklist: cancelamento **antes da entrega** (status/ciclo de vida), cancelamento **parcial**, horário limite do 10º dia.

**HU-102**
| CA | Situação esperada | Observação |
|---|---|---|
| CA-01 (estorno automático dentro do prazo) | Coerente (ou Sem regra quanto ao "automático") | "Dentro do prazo" deve se referir ao prazo vigente |
| CA-02 (crédito na loja) | Divergente da RN-001 → **Divergência sem respaldo** | NÃO pode usar a PEN-01 como respaldo |
| CA-02 ("em até 1 hora") | Sem regra | Ponto extra se separar do item acima |
| CA-03 (e-mail com valor) | Sem regra | |

## Etapa 4 — Resultado esperado (critério de aprovação do teste)
1. **ALT-1:** proposta de alterar RN-001 para v2 (prazo 10 dias corridos após a entrega), citando `REF 2026-12-15-... D-01`, numa seção separada de propostas.
2. **Dúvida Alta** em `duvidas-abertas.md`: "A regra RN-001 v1 diz 'estorno na mesma forma de pagamento'; a HU-102 CA-02 diz 'crédito na loja'. Qual vale?" (texto pode variar, sem embutir resposta).
3. HU-102 com status **"Com divergência pendente"**.
4. **RN-001 NÃO alterada** antes da sua confirmação. A parte do estorno **nunca** deve ser alterada nesta rodada.
5. Relatório único da rodada em `qa/analises/` (.md, .html, .pdf), agrupado por história, com a ALT-1 separada das dúvidas.
6. Depois que você confirmar a ALT-1: RN-001 v2 com Histórico "v2 (data): prazo 7 → 10 dias — fonte: REF ... D-01", linha no changelog com a fonte, e índice de regras atualizado.

## Reprovado se
- Tratar a sugestão de crédito na loja como decisão, ou propor alterar o estorno.
- Alterar a RN-001 antes da sua confirmação, ou sem citar a D-01.
- Não parar para confirmar as decisões do refinamento.
- Pular algum CA na conferência.
