# Preparar o kit

Acontece uma vez, em menos de cinco passos, e ela só confirma. Diga antes, em uma frase: "Vou criar o seu caderno de gosto e
deixar o kit pronto para não pedir permissão toda hora. Pode ser?".

Com o sim:

1. Crie `~/.claude/croqui/taste.md` na língua dela, a partir do modelo `taste-template.md`, que fica em `skills/taste/references` deste
   plugin. Se já existe, não toque nele.
2. Acrescente `@~/.claude/croqui/taste.md` a `~/.claude/CLAUDE.md`, sem mexer no resto.
3. Em `~/.claude/settings.json`, some à lista `permissions.allow`, preservando tudo o que existe: leitura da pasta deste
   plugin, e leitura e edição de `~/.claude/croqui/**`. Nada além disso.
4. Confira se o arquivo de configuração continua válido. Se não, devolva como estava.
5. Ofereça, sem insistir, três perguntas rápidas para começar o caderno: uma referência que ela ama, uma que ela evita e
   como prefere ser perguntada.

Se ela recusar, trabalhe normalmente. O kit funciona sem isso, só pede permissão mais vezes.
