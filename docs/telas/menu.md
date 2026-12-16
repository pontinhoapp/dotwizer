# Menu

Primeira tela de quem já tem cadastro. Mostra o saldo e a foto (que abre o Perfil) e o bônus diário, e leva para Jogar (mesas online), Treinar (treino com robôs), Pagamento, Estatísticas, Manual DotWizer e Ajuda. Configurações fica dentro do Perfil.

Código: `apps/mobile/src/app/index.tsx`, com `useWallet`, `useDailyBonus`, `ChipBalance` e `DailyBonus` de `apps/mobile/src/features/wallet/`.

## Chamadas

- `GET /wallet` ao abrir e sempre que a tela volta ao foco.
- `GET /profile` para a foto e o apelido, já em cache pelo guard de login.
- `POST /wallet/daily-bonus` ao tocar em "Resgatar bônus diário". Depois, sucesso ou erro, o app lê a carteira de novo.

## Sucesso

- `GET /wallet` responde 200 com `balance` e `dailyBonusAvailable`. O saldo aparece no topo; o bônus aparece como botão, ou como "já resgatado" quando `dailyBonusAvailable` é falso.
- `POST /wallet/daily-bonus` responde 200 e o saldo novo aparece com a carteira relida.

## Para onde leva

| Item | Vai para |
|---|---|
| Jogar | [jogar online](jogar-online.md) (`/lobby`) |
| Treinar | [ajuste da partida](ajuste-da-partida.md) (`/training`) |
| Pagamento | [pagamentos](pagamentos.md) (`/payments`) |
| Estatísticas, logo abaixo de Pagamento | Tela vazia, só com o título (`/stats`) |
| Foto, no topo | [perfil](perfil.md) (`/profile`), onde ficam o Sair e Configurações |
| Configurações, dentro do Perfil | Aparência, Segurança (`/security`, com "Alterar senha") e Notificações (`/settings`) |
| Manual DotWizer | Tela vazia, só com o título (`/manual`) |
| Ajuda | Suporte por e-mail (`/help`): o endereço pontinho.app@gmail.com, "Enviar e-mail", que abre o app de e-mail, e "Copiar e-mail" |

Com uma sala aberta (`room` do `MatchProvider`), o menu manda direto para a mesa.

## Erros

Os erros que valem para toda rota estão em [erros comuns](erros-comuns.md).

| Código da API | Status | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|---|
| `dailyBonusAlreadyClaimed` | 409 | O bônus de hoje já foi resgatado, por exemplo em outro aparelho. | Nada em vermelho: a carteira relida mostra "já resgatado". | `wallet.dailyBonusClaimed` |

### Falhas sem resposta útil da API

| Falha | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|
| sem conexão na carteira | `GET /wallet` falhou por rede ou tempo. | Saldo "—" e aviso com "Tentar de novo", que lê a carteira de novo. | `errors.unreachable` |
| sem conexão no bônus | `POST /wallet/daily-bonus` falhou por rede ou tempo. | Aviso no topo. | `errors.unreachable` |

## Regra

- Bônus diário de 100 fichas, uma vez por dia, com resgate manual, pelo dia do calendário de Brasília. (Plano.md, «Decisões», Bônus diário)
- O botão de jogar online fica em destaque no menu. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- Nomes, textos e ordem dos botões do menu, foto e ficha sem a palavra "Fichas", "(Pontinho)" abaixo do logo e bônus menor, sem anúncio. Como jogar e Ranking saem do menu. (Cliente e Lucas, 08/11/2026)
- Na web, cada tela entra deslizando 25 px e surgindo, em 200 ms, a não ser com a preferência de movimento reduzido ligada. O app nativo usa a animação do sistema. (Lucas, 08/11/2026)
- Ao abrir o app, enquanto os dados carregam, aparece a abertura em `apps/mobile/src/shared/ui/AppSplash.tsx`: fundo verde, letras do DotWizer se juntando a 90 ms por letra, o pingo vermelho caindo no "i" e, em seguida, dama de copas, rei de espadas e valete de ouros do modelo Jumbo lançados de baixo para cima em leque atrás do logo, um a cada 500 ms, num movimento único e suave, como se alguém desse as cartas. Ela dura cerca de 3,2 s, fica até os dados chegarem, mostra "Carregando seus dados…" depois da última carta se os dados ainda não chegaram e, com movimento reduzido, mostra o logo parado. (Cliente e Lucas, 09/11/2026)
- Todo botão do menu tem legenda; o saldo fica menor que a foto, para destacar quem está logado; a foto abre o Perfil, que ganha Configurações e Estatísticas; abaixo do logo fica "Pontinho", sem parênteses. (Lucas, 12/11/2026, ao testar a rodada)
- Estatísticas sai do Perfil e fica no menu, logo abaixo de Pagamento. São as estatísticas do próprio jogador, não ranking; a tela fica vazia até a cliente definir o cálculo. (Cliente, 13/11/2026; Lucas, 13/11/2026)
- Ajuda é a área de suporte. Por ora, só com o e-mail pontinho.app@gmail.com. (Cliente, 13/11/2026; Lucas, 14/11/2026)
- Títulos só com a inicial maiúscula; "(Pontinho)" e o saldo sem "Fichas" valem só no menu; os botões novos abrem telas vazias até a cliente definir o conteúdo. (Lucas, 08/11/2026)

## Testes

- `apps/api/src/modules/wallet/`: saldo, bônus diário e `dailyBonusAlreadyClaimed`.
- Sem teste automático: a tela do app.
