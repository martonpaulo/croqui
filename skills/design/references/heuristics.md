# Heurísticas e acessibilidade

## As dez heurísticas de Nielsen, como perguntas

1. **Estado visível:** a pessoa sabe o que está acontecendo agora?
2. **Mundo real:** as palavras são as dela, ou as do sistema?
3. **Controle:** dá para sair, voltar e desfazer?
4. **Consistência:** a mesma coisa tem sempre o mesmo nome, lugar e aparência?
5. **Prevenção de erro:** a tela evita o erro antes de ele acontecer?
6. **Reconhecer, não lembrar:** ela precisa guardar algo de uma tela para outra?
7. **Eficiência:** quem usa todo dia tem um caminho curto?
8. **Só o necessário:** o que sumiria sem ninguém sentir falta?
9. **Recuperação:** o erro diz o que falhou e o que fazer?
10. **Ajuda:** quem trava encontra ajuda ali mesmo?

## Tarefa e estados

- Há uma ação principal por tela, e ela parece a principal.
- Passe por cada estado que pode existir: vazio, carregando, parcial, cheio, erro, sucesso, desabilitado.
- Um resultado, aviso ou erro não empurra o resto da tela.
- O que pode ser desfeito acontece na hora e oferece Desfazer. O que não pode pede confirmação com o
  nome da ação: "Excluir 3 fotos", nunca "OK".
- Formulário: o campo é julgado depois que a pessoa sai dele. Um envio que falha mantém o que foi digitado.

## Acessibilidade

- Texto com contraste de 4,5:1. Texto grande (24 px, ou 18,66 px em negrito) e partes de controles com 3:1.
- Cor nunca é o único sinal. Use também texto, ícone, forma ou posição.
- Alvo de toque: 24 × 24 px no mínimo na web (WCAG 2.5.8). No celular, prefira 44 × 44.
- Tudo funciona pelo teclado, com foco visível, na ordem de leitura. O foco nunca fica escondido.
- Uma janela sobreposta prende o foco, fecha com Esc e devolve o foco a quem a abriu.
- Arrastar sempre tem uma alternativa com um clique.
- Campo tem rótulo visível. O exemplo dentro do campo não é rótulo.
- A tela continua usável com zoom de 200% e texto longo.

## Cara de página gerada

Para cada escolha livre (cor, layout, imagem, texto, movimento), pergunte: um pedido parecido, para outro
produto, daria a mesma coisa? Tire mentalmente cada enfeite. Se nada se perde, ele sai.
