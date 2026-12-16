# Auditar

Uma crítica olha uma tela. Uma auditoria percorre o produto e entrega um plano de correção. Só olha e relata.

## 1. Combine o tamanho

Mostre a lista de telas e fluxos que encontrou e proponha um recorte: o caminho mais usado ou mais arriscado
primeiro. Pergunte uma coisa só: esse recorte serve? Se for grande, faça por partes, com um resultado a cada parte.

Audite produto dela, ou página pública. Em produto com login, ela entra. Não envie formulário, não compre e não apague
nada durante a auditoria.

## 2. Percorra como usuário

Para cada fluxo: comece do zero, tente a tarefa, provoque um erro, volte, use só o teclado e reduza para 375 px.
Capture cada tela uma vez em celular e uma em computador.

## 3. Passe as lentes

1. **Tarefa e heurísticas**, com [heuristics.md](heuristics.md).
2. **Acessibilidade medida, não estimada:** contraste calculado, ordem do foco, nome dos controles, alvo de toque,
   zoom de 200%. Verificação automática acha só uma parte. Diga o que precisa de teste com pessoas.
3. **Textos**, com [writing.md](writing.md): o mesmo termo no produto inteiro.
4. **Consistência:** a mesma peça igual em todas as telas. Variação sem motivo é achado.
5. **Estados**, com [states.md](states.md): quais faltam.
6. **Animação**, com [motion.md](motion.md), se houver.

## 4. Junte pela causa

Dez botões errados são um achado: o componente. Separe o que é do sistema, que se corrige uma vez, do que é de uma
tela. Tente derrubar cada achado antes de aceitar.

## 5. Entregue

- **Primeiro, três linhas:** o estado geral, o maior risco e a correção que mais vale a pena.
- **O plano:** corrigir agora, corrigir depois, discutir. Cada item tem gravidade de 0 a 4, tela, print, efeito na
  pessoa, correção e esforço estimado como pequeno, médio ou grande.
- **O que funciona** e deve ficar.
- **O que não foi visto.**

Ofereça uma [página visual](visual-page.md) se ela for apresentar. Guarde em `design/auditoria-AAAA-MM-DD.md`, para
comparar na próxima vez: resolvido, continua, novo.
