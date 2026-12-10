# Agente — ajustes e lições deste projeto

Vale SÓ para este projeto. O agente `analise-regras` (e o subagente `analista-regras`) lê este arquivo no início de toda análise, junto com o `aprendizados.md` global.
Precedência: quando um ajuste ou lição daqui conflitar com o global (SKILL.md ou aprendizados.md), vale o DESTE arquivo.

- **Ajustes**: mudanças no comportamento do próprio agente só neste projeto (formato, idioma, passo extra). Ex.: "Gherkin em PT-BR".
- **Lições**: padrões de análise de regras que valem só para este cliente ("quando aparecer X, perguntar Y"). Podem citar termos e regras do projeto.

Formato das linhas: `- [AAAA-MM-DD] <texto>`
Só se grava aqui com aprovação do QA. Lição que se repetir em outro projeto pode ser promovida ao global: o agente entrega um prompt genérico para a conversa de manutenção do plugin (o projeto nunca altera o plugin).

## Ajustes
<!-- Ex.: - [2026-12-08] Condições de teste em Gherkin, em PT-BR (Dado/Quando/Então) -->

## Lições
<!-- Ex.: - [2026-12-08] Regra que cita "pedido de assinatura" → perguntar se vale para a renovação automática -->
