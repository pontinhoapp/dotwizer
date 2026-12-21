# Extrato

Aberto pelo Perfil. Mostra tudo o que entrou e saiu das fichas da carteira, separado por dia.

Código: `apps/mobile/src/app/statement.tsx` e `apps/mobile/src/features/statement/StatementScreen.tsx`; na API, `apps/api/src/modules/wallet/` (`statement.ts`).

## Chamada

`GET /wallet/statement` ao abrir, com até 7 dias com movimento. "Ver dias anteriores" repete a chamada com `before` igual ao `nextBefore` da resposta.

## Sucesso

A API responde 200 com `days` e `nextBefore`. Cada dia traz o nome ("Hoje", "Ontem" ou a data), a soma do dia e os movimentos, do mais novo para o mais antigo: check-in diário, compra de fichas e jogos. O jogo aparece como "Jogo #1", numerado dentro do dia, com a mesa, o número de rodadas e o total; tocar nele abre a entrada, o ganho ou a perda de cada rodada, o bolo e o bônus de vitória. Sem movimento, mostra um aviso.

## Erros

Os erros que valem para toda rota estão em [erros comuns](erros-comuns.md). Qualquer falha mostra `statement.loadFailed`, com "Tentar de novo".

## Regra

- Extrato separado por dia, com jogos, check-in, compras e bônus. (Lucas, 20/12/2026)
- O dia é o do calendário de Brasília. Uma partida que passa da meia-noite aparece nos dois dias, cada um com as suas rodadas.
- A entrada sai quando a partida começa, e o bolo entra para o vencedor no fim; as duas aparecem dentro do jogo, junto das rodadas. Sentar na mesa e sair antes do começo não desconta nada. (Lucas, 21/12/2026)
- O treino e as salas com amigos não aparecem, porque não mexem na carteira.

## Testes

- `apps/api/src/modules/wallet/statement.routes.spec.ts`: rodadas somadas, bônus, numeração por dia, páginas de 7 dias e só a própria conta.
- Sem teste automático: a tela do app.
