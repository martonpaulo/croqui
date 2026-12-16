# Protótipo

O resultado é algo que ela clica e julga. O código é só o meio, e não aparece na conversa.

## 1. Saiba o trabalho da tela

Quem usa, o que veio fazer e qual é a **uma** próxima ação. Se houver design system, leia e use só as peças
dele. Uma peça nova é proposta à parte, com o nome «proposta».

## 2. Liste os estados em palavras

Passe pelo [catálogo](states.md). Em tela nova, mostre a lista curta do que se aplica e o que ficou
de fora, e espere o sim. Em mudança pequena, só confira e siga.

## 3. Monte

- Comece pelo caso real mais difícil: nome comprido, muitos itens, situações misturadas. Dado arrumado esconde defeito.
- Protótipo em um arquivo HTML só, que abre com dois cliques, sem internet quando der.
- Uma barra discreta, fora do desenho, troca de estado e de tamanho (celular e computador).
- O que parece clicável funciona, ou diz que é ilustração.
- Dados inventados são marcados fora da tela como exemplo.
- **No Figma**, só quando ela pedir e houver conexão com escrita. Trabalhe em uma página nova, chamada «Rascunho
  Claude». Nunca altere um quadro existente sem o sim para aquele quadro.

## 4. Confira

Olhe cada estado renderizado, em 375 px e 1440 px. Trocar de estado não faz a tela pular. Todo estado tem uma
saída. Passe pelas lentes da [crítica](heuristics.md) e corrija antes de mostrar.

## 5. Entregue

Abra para ela, diga em uma linha o que olhar primeiro, e pergunte o que ela mudaria.

Se o destino for desenvolvimento, gere também uma folha de entrega visual: estados, medidas, tokens, textos
finais e comportamento, em linguagem que um desenvolvedor use sem perguntar.
