# Croqui

Veja como funciona em [croqui.martonpaulo.com](https://croqui.martonpaulo.com/).

Um processo de design para o Claude Code. Você fala normalmente, e ele escolhe o caminho: entrevista, personas,
alternativas, protótipo, crítica, diagrama, página visual ou design system. Ele aprende o seu gosto com o uso, e responde na
língua em que você escrever.

## Instalar

Você só precisa do Claude Code. O Figma e o navegador são opcionais, e o kit oferece ajuda quando forem úteis.

1. No Claude Code, adicione o catálogo:

   ```
   /plugin marketplace add martonpaulo/croqui
   ```

2. Instale o kit. Os dois extras vêm junto:

   ```
   /plugin install croqui@croqui
   ```

3. Feche e abra o Claude Code, e escreva: "Prepara o Croqui". Ele cria o seu caderno de gosto.

Para receber versões novas, abra `/plugin`, vá em **Marketplaces**, escolha `croqui` e ligue a atualização automática.

## O que vem junto

| Parte | O que faz | Custo em cada conversa |
| --- | --- | --- |
| `croqui` | o processo e a memória de gosto | cerca de 220 tokens |
| `croqui-motion` | animação, por [Emil Kowalski](https://github.com/emilkowalski/skills) | cerca de 390 tokens |
| `croqui-interface` | cor, tipografia, layout, acabamento e acessibilidade, por [Jakub Krehel](https://github.com/jakubkrehel/skills) | cerca de 210 tokens |

Os extras são baixados dos repositórios dos autores, com licença MIT, em uma versão fixa. Os guias só são lidos quando o
trabalho pede.

## Usar

Conte o que você precisa, como contaria a um colega:

- "Os clientes abandonam o cadastro no meio. Me ajuda a entender?"
- "Me mostra três jeitos de fazer essa tela."
- "O que está estranho neste print?"
- "Transforma esta pesquisa em uma página bonita para eu apresentar."
- "Desenha o fluxo de compra."
- "Faz uma auditoria do meu site."
- "Tem algum plugin bom para isso?"

## Ensinar o seu gosto

Diga "gostei", "não gostei porque..." ou "sempre faça assim". Com o seu sim, ele guarda a regra em
`.claude/croqui`, na pasta do seu usuário. Uma atualização do kit não mexe ali.

- "O que você sabe do meu gosto?"
- "Esquece isso."
- "Faz uma faxina nas minhas preferências."

## Deixar com a sua cara

Quase tudo é padrão de partida e pode mudar: passos, formatos, estilo, quantidade de perguntas. Se você tem um jeito próprio
de fazer algo, conte e peça: "guarda isso como um guia". Para quem for manter o kit, veja [ARCHITECTURE.md](ARCHITECTURE.md).

Créditos em [NOTICE.md](NOTICE.md). Licença MIT.
