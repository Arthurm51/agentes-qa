# Modelo de arquivo de cenários (um arquivo por história: qa/cenarios/<épico>/HU-XXX.feature; regra sem história: qa/cenarios/<épico>/RN-XXX.feature)
# Idioma padrão: inglês. Se qa/agente-projeto.md definir outro idioma, a 1ª linha do arquivo vira "# language: <código>" (ex.: pt) e as palavras-chave seguem esse idioma.
# Tags: @RN-XXX (regra), @HU-XXX-CA-0X (história + critério), @BUG-XXX (regressão de bug). ID do cenário: @CEN-XXX (único no projeto).
# Fontes: RN-XXX vN, HU-XXX vN

@HU-XXX
Feature: <título da história ou da regra>

  Background:
    Given <pré-condição comum, se houver>

  @CEN-001 @RN-XXX @HU-XXX-CA-01
  Scenario: <comportamento verificado, em uma linha>
    Given <contexto>
    When <ação>
    Then <resultado observável>

  @CEN-002 @RN-XXX @HU-XXX-CA-02
  Scenario Outline: <comportamento com variação de dados>
    Given <contexto com <campo>>
    When <ação>
    Then <resultado <esperado>>

    Examples:
      | campo | esperado |
      | <valor da regra> | <resultado da regra> |
