# Manual

Tutorial das regras, aberto pelo menu (Manual DotWizer). São 12 passos curtos e uma tela final. Cada passo tem um texto, uma cena animada com as cartas do app e, do segundo em diante, uma pergunta com retorno na hora.

Código: `apps/mobile/src/app/manual.tsx` e `apps/mobile/src/features/manual/`. O conteúdo dos passos fica em `steps.ts`, e os textos, em `apps/mobile/src/messages/manual.json`.

## Chamada

Sem chamada à API. Nada é gravado: quem sai no meio recomeça do passo 1, e trocar de passo limpa a resposta.

## Passos

1. O objetivo
2. Trinca
3. Sequência, com o ás baixo e alto
4. Coringa, com a troca pela carta verdadeira
5. Coringa de vira
6. A sua vez: comprar, pegar o descarte, baixar e descartar
7. Encaixar e descartar
8. Bater
9. Bater fora da vez e blefe
10. Pontos da mão e rodada sem batida
11. Passou de 100, volta e fim da partida
12. Fichas, déficit e bônus de vitória

## Comportamento

- A barra de progresso leva a qualquer passo. "Anterior" e "Avançar" ficam no fim da tela, e a seta do topo sai do manual.
- A cena avança sozinha a cada 3,2 s e para no último quadro. "Ver de novo", em texto acima de "Anterior" e "Avançar", só aparece no fim: volta ao topo e recomeça o passo, com a pergunta em branco. Com movimento reduzido, os quadros trocam no mesmo ritmo, mas as cartas não deslizam. (Lucas, 20/12/2026)
- Errar não trava: a pessoa pode tentar outra resposta ou avançar. O retorno traz texto e ícone, além da cor.
- As cartas e o feltro seguem a escolha em Configurações, Aparência.
- A tela final leva ao [treino](ajuste-da-partida.md), ao começo do manual ou ao menu.

## Regra

- As regras ensinadas são as de [regras de negócio](../BUSINESS-RULES.md), «Regras do jogo» e «Fichas». A resposta certa de cada pergunta é calculada pelas funções de `@pontinho/rules`, as mesmas da partida; as explicações são texto e precisam ser revistas se a regra mudar.
- Tutorial didático, em passos navegáveis, com animação e perguntas. (Lucas, 20/12/2026)

## Testes

- Sem teste automático na tela. As regras usadas nas respostas são cobertas em `packages/rules/test/`.
