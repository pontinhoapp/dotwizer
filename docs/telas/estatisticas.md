# Estatísticas

Aberta pelo Perfil. Mostra o desempenho do próprio jogador, somando as partidas online e com amigos.

Código: `apps/mobile/src/app/stats.tsx` e `apps/mobile/src/features/stats/StatsScreen.tsx`; na API, `apps/api/src/modules/stats/`.

## Chamada

`GET /stats` ao abrir.

## Sucesso

A API responde 200 com `matches`, `wins`, `winStreak`, `bestWinStreak` e `recentMatches`. A tela mostra o aproveitamento (vitórias divididas por partidas), as partidas, as vitórias, as vitórias seguidas até a última partida, a melhor sequência e as 10 últimas partidas, com o tipo, a data e as fichas ganhas ou perdidas. Sem partidas, mostra um aviso e o botão Jogar.

## Erros

Os erros que valem para toda rota estão em [erros comuns](erros-comuns.md). Qualquer falha mostra `stats.loadFailed`, com "Tentar de novo".

## Regra

- Conta toda partida terminada, online e com amigos, sem separar os números por tipo. O treino não conta, porque não é gravado. (Lucas, 20/12/2026)
- Partida que acaba antes da primeira rodada não conta. Sair ou ser eliminado conta como derrota.
- O resultado online inclui o bônus de vitória. Com amigos, as fichas valem só dentro da partida.

## Testes

- `apps/api/src/modules/stats/stats.routes.spec.ts`: soma dos dois tipos, sequência de vitórias, 10 últimas e partidas que não contam.
- Sem teste automático: a tela do app.
