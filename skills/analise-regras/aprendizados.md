# Aprendizados compartilhados (todos os projetos)

Lições GENÉRICAS de análise. Nunca registrar aqui nome de projeto, cliente, valores, regras ou dados reais.
Formato: `- [AAAA-MM-DD] <padrão> → <o que verificar/perguntar>`

## Lições
- [2026-12-01] Regras com termo de valor genérico ("compras", "pedido acima de") → perguntar a base de cálculo (com/sem frete, antes/depois de descontos) e a ordem de cálculo entre as regras que usam esse valor
- [2026-12-02] Duas regras sobre o mesmo benefício com limites escritos de forma diferente ("acima de X" × "a partir de Y") → calcular a faixa entre os limites e perguntar qual vale
- [2026-12-02] Regra com exceções encadeadas ou referência cruzada ("vale a regra de outro perfil") → montar tabela de decisão e confirmar cada célula deduzida
- [2026-12-02] Ação bloqueada durante um status intermediário (ex.: em análise) e ação com prazo → perguntar se o prazo fica suspenso durante o bloqueio
- [2026-12-08] Prazo "em até N dias após X" → perguntar o evento que inicia a contagem, dias corridos/úteis, até que hora vale o último dia e o fuso
- [2026-12-08] Benefício que depende do valor do pedido + cancelamento ou devolução parcial → perguntar se o benefício é revisto quando o pedido cai abaixo do limite
- [2026-12-08] Regra de validação de entrada que cita só um campo → listar todos os pontos de entrada do fluxo (escolhas, confirmações, repetições) e perguntar o tratamento de entrada inválida em cada um
- [2026-12-08] Preferência do usuário (tema, idioma, som) em sistema sem cadastro/histórico → perguntar se persiste entre aberturas e qual é o valor inicial
- [2026-12-09] Regra permite escolher o status inicial no cadastro e outras regras gravam dados "ao passar para" um status → perguntar se o cadastro conta como transição e quais dados são gravados
- [2026-12-09] Resposta ou decisão cria uma transição de retorno no fluxo → reconferir as regras com condição histórica ("nunca passou por", "se já existir")
- [2026-12-09] Dado gravado pelo sistema sem regra que diga onde aparece ou para que serve → perguntar onde o usuário o vê e se ele é necessário nesta versão
