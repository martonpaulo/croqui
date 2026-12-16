# Receita

O que separa uma página que dá vontade de ler de um relatório. Evite colunas apertadas lado a lado, cores apagadas e
blocos todos iguais.

## Ritmo

- **Uma ideia por tela.** Cada item importante ocupa a própria faixa, com fundo próprio, e respira.
- **Uma coluna de leitura**, com cerca de 54rem. Lado a lado só quando comparar é o objetivo.
- **O detalhe aparece aos poucos:** abas ou seções que abrem. Informação importante nunca some, só espera.
- **Começa pelo resultado.** A primeira tela já mostra a resposta, em imagem.
- Navegação fixa e pequena (anterior, voltar, próxima) quando há muitas telas.

## Cor e forma

- Fundo claro em tom pastel, um por faixa, e a cena no tom mais forte da mesma cor.
- Um tom escuro único para texto, como `#1d2440`, no lugar de preto.
- Cores vivas só nas ilustrações e no que se clica.
- Cantos bem redondos, sombra chapada e curta, poucas bordas.
- Este é um ponto de partida. Assunto, marca e gosto mudam a paleta.

## Letras

- Uma letra com personalidade nos títulos e uma neutra no texto. Exemplo: Outfit e Figtree.
- Texto de 17 a 18 px, entrelinha de 1,6. Títulos grandes, com no máximo duas linhas.

## Cenas animadas

- Uma cena SVG por ideia, que **mostra o que a ideia faz**. O robô leva dados para uma tabela,
  em vez de ficar parado.
- Monte com peças pequenas reutilizáveis: janela, folha, pessoa, balão de fala, moeda.
- Dois ou três movimentos por cena, lentos, de 2 a 5 segundos, com inícios diferentes.
- Só `transform` e `opacity`. As cenas fora da tela ficam paradas, com `IntersectionObserver`.
- Comece respeitando `prefers-reduced-motion`, e ofereça um botão de pausar visível.
- Em SVG, use `transform-box: fill-box` e defina `transform-origin`.
- Um seletor geral como `svg g[class]` vence `svg .flutua` e apaga a animação sem avisar. Escreva o geral como
  `svg g:where([class])`, e confirme que cada cena se move.

## Interação

- Mexer responde a uma pergunta: "e se isto pesar mais?", "quanto dá com 200 por mês?".
- O resultado muda na hora, ao lado do controle.
- Controle com a largura toda e espaço em volta. Espremido, ninguém usa.
- A página faz sentido para quem não mexe em nada.
- Toda mudança tem volta visível. Em vez de um botão que troca de nome, mostre os dois estados lado a lado, com o atual
  marcado.
- Causa e resultado ficam em blocos separados, cada um com seu título.

## Texto

- Direto, com frases curtas e palavras comuns.
- **Cada conceito ganha um exemplo concreto:** o que é, quem usa, o que faz e o que recebe.
- Explique o contexto que a pessoa pode não ter. Não presuma cultura, sigla ou termo técnico.
- Prós e contras honestos, com a fonte ao lado do número. Diga o que não se sabe.
