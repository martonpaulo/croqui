# Animação

## Deve se mover?

- Cada animação tem um motivo: mostrar de onde algo veio, mudança de estado, explicar, dar retorno ou
  evitar um salto brusco. Sem motivo, sai.
- Ação repetida muitas vezes por dia, ou feita pelo teclado, não anima.
- Número só anima quando o valor mudou de verdade.

## Durações em interface

| Elemento | Duração |
| --- | --- |
| Pressionar um botão | 100 a 160 ms |
| Dica de tela | 125 a 200 ms |
| Menu | 150 a 250 ms |
| Janela, painel, aviso | 200 a 500 ms |

São faixas de partida para interface de trabalho, não limites. Uma cena ilustrada ou uma história segue o próprio ritmo.

## Como

- Entrada e saída de elementos com `ease-out`. Nada nasce de `scale(0)`: comece perto do tamanho final.
- Anime `transform` e `opacity`. Largura, altura e posição travam a página.
- O menu cresce a partir do botão que o abriu.
- O que pode ser interrompido usa transição, não `@keyframes`.
- Efeito de passar o mouse que move algo fica em `@media (hover: hover) and (pointer: fine)`.
- Com `prefers-reduced-motion: reduce`, deslocamento, escala e repetição automática param. Uma troca curta
  de cor ou opacidade pode ficar.
- Movimento automático de mais de 5 segundos tem um botão de pausar (WCAG 2.2.2).

## Verifique vendo

Uma regra de CSS pode anular a animação sem dar erro. Compare dois momentos da tela, ou leia
`getComputedStyle(el).transform` duas vezes. Depois teste com movimento reduzido.
