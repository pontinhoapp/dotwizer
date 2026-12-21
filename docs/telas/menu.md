# Menu

Primeira tela de quem já tem cadastro. Mostra o saldo, a foto (que abre o Perfil), o card de nível, pontos e posição e o check-in diário, e leva para Jogar (mesas online), Treinar (treino com robôs), Pagamento, Manual DotWizer e Ajuda. Estatísticas e Configurações ficam dentro do Perfil.

Código: `apps/mobile/src/app/index.tsx`, com `useWallet`, `useDailyBonus`, `ChipBalance` e `DailyBonus` de `apps/mobile/src/features/wallet/` e `ProgressCard`, `CheckInScreen` e `LevelScreen` de `apps/mobile/src/features/progress/`; na API, `apps/api/src/modules/progress/`.

## Chamadas

- `GET /wallet` ao abrir e sempre que a tela volta ao foco.
- `GET /progress` ao abrir, sempre que a tela volta ao foco e depois do check-in.
- `GET /progress/ranking` na tela de nível.
- `GET /profile` para a foto e o apelido, já em cache pelo guard de login.
- `POST /wallet/daily-bonus` ao tocar em "Fazer check-in diário", que é o resgate do bônus diário. Depois, sucesso ou erro, o app lê a carteira de novo.

## Sucesso

- `GET /wallet` responde 200 com `balance` e `dailyBonusAvailable`. O saldo aparece no topo; o botão de check-in só aparece quando `dailyBonusAvailable` é verdadeiro.
- `GET /progress` responde 200. O card mostra só o nível, numa carta verde-limão, os pontos e a posição ("3º"), e abre a tela de nível.
- `POST /wallet/daily-bonus` responde 200, o saldo novo aparece, o botão some até o dia seguinte e abre a tela do check-in (`/check-in`): os 5 dias são a sequência A-2-3-4-5 de copas (`DayCards`); a carta de hoje vira, recebe o check e as moedas caem, com "2º de 5 dias", as fichas ganhas e o que falta para o dia contar. "Fechar" volta ao menu. O dia da tela conta os dias completos seguidos antes de hoje, mais hoje (`checkInDay`). Com movimento reduzido, a carta já aparece virada e não há moedas.
- A tela de nível (`/level`) mostra o nível atual, os dias seguidos nas mesmas 5 cartas (a de hoje, enquanto incompleta, fica fechada, erguida e contornada), o que falta hoje, os níveis em cartas (concluídos com check, o atual em verde-limão com "Você" e os bloqueados fechados, no máximo os 15 mais próximos do atual), o ranking e como ganhar pontos. O ranking traz os 50 primeiros e, se estiver depois deles, a própria pessoa no fim; dos outros aparecem só apelido, foto e pontos.

## Para onde leva

| Item | Vai para |
|---|---|
| Card de nível | Tela de nível e ranking (`/level`) |
| Check-in diário | Tela do check-in (`/check-in`) |
| Jogar | [jogar online](jogar-online.md) (`/lobby`) |
| Treinar | [ajuste da partida](ajuste-da-partida.md) (`/training`) |
| Pagamento | [pagamentos](pagamentos.md) (`/payments`) |
| Foto, no topo | [perfil](perfil.md) (`/profile`), onde ficam o Sair, Estatísticas e Configurações |
| Informações pessoais, dentro do Perfil | Dados da conta, contato e endereço (`/personal-info`) |
| Estatísticas, dentro do Perfil | [Estatísticas](estatisticas.md) (`/stats`) |
| Extrato, dentro do Perfil | [Extrato](extrato.md) (`/statement`) |
| Configurações, dentro do Perfil | Aparência, Segurança (`/security`, com "Alterar senha") e Notificações (`/settings`) |
| Manual DotWizer | [manual](manual.md) (`/manual`), o tutorial das regras |
| Ajuda | Suporte por e-mail (`/help`): o endereço pontinho.app@gmail.com, "Enviar e-mail", que abre o app de e-mail, e "Copiar e-mail" |

Com uma sala aberta, o menu manda direto para a mesa ou, na espera, para a lista de mesas. Se a conta tem um lugar guardado no servidor (`GET /seat`), o app volta sozinho para ele ou mostra "Você tem uma partida em andamento", com "Voltar à partida". (Lucas, 21/12/2026)

## Erros

Os erros que valem para toda rota estão em [erros comuns](erros-comuns.md).

| Código da API | Status | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|---|
| `dailyBonusAlreadyClaimed` | 409 | O check-in de hoje já foi feito, por exemplo em outro aparelho. | Nada em vermelho: a carteira relida tira o botão. | sem texto |

### Falhas sem resposta útil da API

| Falha | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|
| sem conexão na carteira | `GET /wallet` falhou por rede ou tempo. | Saldo "—" e aviso com "Tentar de novo", que lê a carteira de novo. | `errors.unreachable` |
| falha no progresso | `GET /progress` falhou. | O card mostra "—", sem aviso, e o check-in continua funcionando; a tela do check-in sai sem os dias, com um check grande no lugar das cartas. Na tela de nível, aviso com "Tentar de novo". | `progress.loadFailed` |
| falha no ranking | `GET /progress/ranking` falhou. | Aviso com "Tentar de novo" na seção do ranking. | `progress.rankingFailed` |
| sem conexão no bônus | `POST /wallet/daily-bonus` falhou por rede ou tempo. | Aviso no topo. | `errors.unreachable` |

## Regra

- Bônus diário de 100 fichas, uma vez por dia, com resgate manual, pelo dia do calendário de Brasília. (Plano.md, «Decisões», Bônus diário)
- O botão de jogar online fica em destaque no menu. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- Nomes, textos e ordem dos botões do menu, foto e ficha sem a palavra "Fichas", "(Pontinho)" abaixo do logo e bônus menor, sem anúncio. Como jogar e Ranking saem do menu. (Cliente e Lucas, 08/11/2026)
- Na web, cada tela entra deslizando 25 px e surgindo, em 200 ms, a não ser com a preferência de movimento reduzido ligada. O app nativo usa a animação do sistema. (Lucas, 08/11/2026)
- Ao abrir o app, enquanto os dados carregam, aparece a abertura em `apps/mobile/src/shared/ui/AppSplash.tsx`: fundo verde, letras do DotWizer se juntando a 90 ms por letra, o pingo vermelho caindo no "i" e, em seguida, dama de copas, rei de espadas e valete de ouros do modelo Jumbo lançados de baixo para cima em leque atrás do logo, um a cada 500 ms, num movimento único e suave, como se alguém desse as cartas. Ela dura cerca de 3,2 s, fica até os dados chegarem, mostra "Carregando seus dados…" depois da última carta se os dados ainda não chegaram e, com movimento reduzido, mostra o logo parado. (Cliente e Lucas, 09/11/2026)
- Todo botão do menu tem legenda; o saldo fica menor que a foto, para destacar quem está logado; a foto abre o Perfil, que ganha Configurações e Estatísticas; abaixo do logo fica "Pontinho", sem parênteses. (Lucas, 12/11/2026, ao testar a rodada)
- Estatísticas são as do próprio jogador, não ranking. (Cliente, 13/11/2026; Lucas, 13/11/2026) Saem do menu e voltam para o Perfil. (Lucas, 20/12/2026)
- O card de nível, pequeno, fica no topo e abre a tela de nível. Abaixo dele vêm o check-in diário, que some depois de feito, Jogar, com o botão verde-limão, e Treinar. (Lucas, 20/12/2026)
- Ajuda é a área de suporte. Por ora, só com o e-mail pontinho.app@gmail.com. (Cliente, 13/11/2026; Lucas, 14/11/2026)
- Títulos só com a inicial maiúscula; "(Pontinho)" e o saldo sem "Fichas" valem só no menu; os botões novos abrem telas vazias até a cliente definir o conteúdo. (Lucas, 08/11/2026)

## Testes

- `apps/api/src/modules/wallet/`: saldo, bônus diário e `dailyBonusAlreadyClaimed`.
- `apps/api/src/modules/progress/progress.routes.spec.ts`: pontos, ranking, empate, contas fora do ranking, nível, dia de Brasília e partidas que não contam.
- `packages/rules/test/progression.test.ts`: nível e dias seguidos.
- Sem teste automático: a tela do app.
