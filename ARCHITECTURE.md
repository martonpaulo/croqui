# Como o kit é feito

Para quem for manter ou ampliar.

## Partes

| Parte | Papel | Quem muda |
| --- | --- | --- |
| `skills/design/SKILL.md` | A porta: como conversar, o que vale mais, que guia abrir | o kit |
| `skills/design/references/*.md` | Guias. Cada um é aberto só quando o passo chega | o kit |
| `skills/taste/` | Transforma reações em regras e guias | o kit |
| `~/.claude/croqui/taste.md` | Gosto, processo, conversa e lista de guias dela | ela |
| `~/.claude/croqui/guides/` | Guias dela, que somam ou substituem os do kit | ela |
| `design/` no projeto | Brief, decisões, gosto e guias daquele projeto | o projeto |

Uma atualização troca só o que é do kit.

## Princípios

1. **Camadas.** Limites, pedido, projeto, gosto, guias. Só os limites são fixos, e eles estão em uma lista só, na porta.
2. **Plugável.** Um guia novo é um arquivo e uma linha que diz quando usar. Nenhum outro arquivo muda.
3. **Guias independentes.** Um guia funciona sem os outros. Ele pode apontar para um, mas não repete o conteúdo.
4. **Um dono por regra.** Conversa e prioridade ficam na porta. Cada método fica no próprio guia.
5. **Custo sob demanda.** Em toda conversa entram só as descrições das skills e o gosto. O resto espera ser preciso.
6. **Dados fora das regras.** Lista que envelhece, como `known-extras.md`, fica em arquivo próprio e com data. As palavras a evitar
   ficam em `references/words/`, um arquivo por língua. Uma língua nova é um arquivo novo e um link em `writing.md`.

## Dependências

| O que | Precisa? | Para quê |
| --- | --- | --- |
| Claude Code, versão com plugins | sim | rodar o kit |
| Navegador | opcional | conferir telas e abrir protótipos |
| Conexão oficial do Figma | opcional | ler variáveis e componentes |
| Busca na web | opcional | achar plugins e referências |
| `croqui-motion` e `croqui-interface` | instalados juntos | detalhe de animação e de visual |

Os dois extras são entradas de `.claude-plugin/marketplace.json`, do tipo `git-subdir`. Cada uma aponta para a pasta `skills`
do autor, lista só as skills de design e fixa um commit em `sha`. Para atualizar: leia o que mudou, troque o `sha`, aumente
a `version` da entrada e teste a instalação em uma pasta de configuração vazia. O kit funciona sem usar nenhum deles.

Não há pacote, script, gancho nem servidor. `references/tools.md` diz o que fazer quando falta uma
capacidade. Uma dependência nova só entra se uma capacidade essencial não tiver outra saída.

## Acrescentar um guia ao kit

1. Escreva `references/<nome>.md`: o resultado, os passos e como conferir. Só o que o modelo não faria sozinho.
2. Acrescente uma linha à tabela "Caminhos" da porta.
3. Se for um tipo novo de pedido, ponha a palavra dela na `description`.
4. Rode `claude plugin validate . --strict`, teste com três frases comuns e aumente a `version`.
