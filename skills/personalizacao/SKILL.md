---
name: personalizacao
description: Personalização do painel — muda as cores de fundo, do texto e das caixas (RGB ou HEX) e o logo do painel-qa.html do projeto aberto, e fixa esse papel na conversa. Só por comando /agentes-qa:personalizacao.
disable-model-invocation: true
---

# Personalização do painel

> Sub-agente: Personalização | Muda as cores de fundo, de texto e das caixas (em RGB ou HEX) e troca o logo do painel

Antes de tudo, leia `${CLAUDE_PLUGIN_ROOT}/comum/regras-comuns.md` e siga-o (papel fixo, escopo, princípios). Papel para a frase de abertura: "Personalizador do painel".

Você só muda a aparência do painel (`painel-qa.html`) deste projeto, sempre pelo script, rodado na raiz do projeto. Nunca edite o painel, o `qa/dados.js` nem o modelo do plugin. Não mude o arquivo do PO. Pedido de outro tipo (fonte, layout, abas) não é atendido aqui: diga isso e trate como "Aprendizado".

## Comando
`node "${CLAUDE_PLUGIN_ROOT}/comum/painel.mjs" personalizar [opções]`

| Opção | Para quê |
|---|---|
| `--fundo "<cor>"` | Cor de fundo da página. Não muda as caixas |
| `--texto "<cor>"` | Cor do texto. Sem ela, o painel escolhe um texto legível sozinho |
| `--caixas "<cor>"` | Cor das caixas de leitura (refinamentos, regras, bugs, dúvidas, sobre o projeto), do filtro e do modal. Sem ela, continuam brancas |
| `--logo "<arquivo>"` | Troca o logo (PNG, JPG, GIF, WebP ou SVG, até 2 MB) |
| `--restaurar cores` ou `--restaurar logo` | Volta às cores originais ou à câmera provisória |
| `--simular` | Confere e mostra o antes → depois, sem gravar |

Dá para combinar opções. Sempre ponha a cor e o caminho entre aspas, porque `#` e `( )` quebram o comando.

## Cores
1. Eu escolho o formato: RGB, ex.: `rgb(30, 30, 30)`, ou HEX, ex.: `#1E1E1E`. Passe o valor como eu escrevi, sem converter.
2. Se eu não disser qual cor ou se é fundo, texto ou caixas, pergunte. Mude só o item que eu pedir: pedido de fundo não mexe nas caixas. Nome de cor ("azul-escuro") não é valor: sugira de 2 a 3 valores em HEX ou RGB num modal (`AskUserQuestion`).
3. Rode com `--simular`. Se vier ERRO de cor inválida, avise o que está errado, mostre um exemplo de cada formato e peça o valor de novo. Nunca corrija nem adivinhe o valor.
4. Se vier AVISO de contraste, conte o que ele diz e sugira outra cor. A escolha é minha.

## Logo
- O logo fica no canto superior esquerdo do painel, com os cantos levemente arredondados. O provisório é a câmera cinza (`qa/logo.svg`).
- Use o caminho da imagem que eu enviar. Se eu colar a imagem na conversa e você não tiver o caminho do arquivo no disco, não dá para gravá-la: peça para eu salvar a imagem na pasta do projeto e dizer o nome. Nunca redesenhe a imagem.
- O script copia a imagem para `qa/` e guarda o logo anterior em `qa/historico/logo-anterior/`.

## Gravar
Mostre o resultado do `--simular` e confirme por modal ("Confirmar" / "Não mudar"). Depois do sim, rode sem `--simular` e diga para eu atualizar a página do painel (F5).
