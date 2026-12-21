# Jogar online

Aberto pelo menu (Jogar online). A pessoa vê as 7 mesas, cada uma com o nome ("1.000 pontos"), o mínimo de fichas e quatro lugares, cada lugar com a foto (ou a inicial) e o apelido de quem já está sentado. Tocar numa mesa abre a confirmação, e "Entrar" senta a pessoa nela. O modelo das cartas é o escolhido em Configurações.

Código: `apps/mobile/src/app/lobby.tsx` e `apps/mobile/src/features/lobby/` (`PreRoom.tsx`, `TableList.tsx`, `SeatStatus.tsx` e `useTables.ts`), com o lugar da pessoa em `apps/mobile/src/features/match/useSeat.ts`; no jogo, `apps/game/src/rooms/pontinho/tableList.ts` e o `publishSeats` do `PontinhoRoom.ts`.

## Chamadas

| Ação | Chamada | Sucesso |
|---|---|---|
| Abrir, e a cada 5 s com a tela aberta | `GET /tables` no servidor do jogo, com o token em `Authorization: Bearer` | 200 com `{ tables: [{ table, players: [{ nickname, photoUrl }] }] }`, sempre com as 7 mesas. |
| "Entrar" na confirmação | `client.joinOrCreate("pontinho", { bots: false, table })`, como em [entrada](../jogo/entrada.md) | A pessoa continua na lista. O card da mesa mostra na hora a foto de quem entra e, no lugar de "vazia", o contador de 30 s, depois "Sair" e, com 3 ou 4 na mesa, "Começa em 10 s" ao lado do "Sair". No zero, abre a partida. |

- A confirmação avisa a entrada de 10% da mesa e que o vencedor leva o total. (Lucas, 21/12/2026)
- `GET /seat`, no servidor do jogo e com o mesmo login, diz se a conta tem um lugar guardado. O menu e esta tela consultam ao abrir: lugar de quem caiu, volta sozinho; lugar ligado a outro aparelho ou de quem saiu, aparece "Você tem uma partida em andamento" com "Voltar à partida", que assume o lugar.
- A lista se atualiza sozinha a cada 5 s enquanto a tela está aberta, e para enquanto a pessoa espera sentada; não há botão "Atualizar". (Lucas, 10/11/2026, a partir do pedido da cliente de 09/11/2026)
- O jogo confere o token com a mesma consulta da entrada (`POST /internal/players/entry`, sem mesa) antes de responder.
- Cada sala online grava no metadata do Colyseus quem está sentado, ao entrar e ao sair da espera, mantendo os campos do `filterBy`. O `GET /tables` lê as salas com `matchMaker.query({ name: "pontinho", locked: false, bots: false })` e, para cada mesa, mostra a primeira sala aberta, a mesma que o `joinOrCreate` escolhe. Sala que já começou fica trancada e some da lista; o treino nunca aparece.
- Mesa sem o saldo mínimo aparece com cadeado e não abre.

## Erros

O `GET /tables` não é rota da API: responde com as recusas do jogo, no corpo `{ code }`.

| Recusa | Status | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|---|
| `invalidToken` | 401 | Sem token, ou a API recusou o token. | Encerra a sessão e volta ao login. | `errors.sessionExpired` |
| `accountDisabled` | 403 | Conta desativada. | Encerra a sessão e volta ao login. | `errors.accountDisabled` |
| `apiUnavailable`, `entryFailed` | 503, 500 | A API não respondeu à consulta do jogador. | Erro acima da lista; as mesas ficam com "—". | `errors.generic` |
| sem conexão | — | O servidor do jogo não respondeu. | Erro acima da lista; as mesas ficam com "—". | `errors.unreachable` |

Ao tocar numa mesa, valem as recusas da entrada: `insufficientBalance` e as falhas mostram o erro embaixo da lista; `openMatch` mostra o aviso de partida em andamento; `invalidToken` e `accountDisabled` levam ao login; `profileIncomplete` leva ao cadastro.

## Regra

- Partida online com fichas, numa das 7 mesas, com 4 lugares; começa 10 s depois de ter 3 pessoas, ou de a 4ª sentar. (Regras.md, «Tipos de partida»)
- A lista mostra quem espera em cada mesa, com apelido e foto, e quantos lugares faltam. (Plano.md, «Decisões», Partida online)
- Na lista, cada pessoa aparece com apelido e foto, nunca com o nome completo. Até chegarem os bonecos, a foto mostra a inicial. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- A lista exige login. (Lucas, 04/11/2026, plano da fatia 2 aprovado: "segue as sugestões")
- Duas pessoas no último lugar: a segunda abre outra sala na mesma mesa e espera, sem aviso (`joinOrCreate`). (Lucas, 04/11/2026, plano da fatia 2 aprovado)

- Título da mesa "{mínimo} pontos" ("1.000 pontos"), com "Mín. {valor} fichas" embaixo, sem o número da mesa nem a palavra aposta. Vale também na sala de espera e na mesa. (Cliente, 09/11/2026; Lucas, 10/11/2026 e 20/12/2026)
- Quatro lugares por mesa, cada um com a foto e o apelido embaixo. (Cliente, 09/11/2026)
- Ao tocar numa mesa, a confirmação "Entrar na mesa de {mesa}?" avisa que a espera é na própria lista, que o Sair libera depois de 30 segundos e que com 3 a partida começa em 10. (Cliente, 09/11/2026; Lucas, 10/11/2026 e 20/12/2026)
- Nos primeiros 30 s a pessoa não sai da mesa: a seta de voltar não age, e recarregar a página devolve o lugar com a contagem de onde estava. O tempo é contado no servidor do jogo. O Sair aparece depois dos 30 s ou durante os 10 s antes da partida. (Cliente, 09/11/2026; Lucas, 10/11/2026 e 20/12/2026)
- A escolha do modelo das cartas saiu desta tela e do treino e fica em Configurações, guardada no aparelho. (Cliente, 09/11/2026; Lucas, 10/11/2026)

## Testes

- `apps/game/test/tables.test.ts`: as 7 mesas com apelido de quem espera, quem sai da espera some, mesa que começou e treino fora da lista, e token ausente ou inválido.
- `apps/game/test/countdown.test.ts`: contagem de 10 s com 3 e com 4, os 30 s de cada pessoa e a volta de quem recarrega.
- Sem teste automático: a tela do app.
