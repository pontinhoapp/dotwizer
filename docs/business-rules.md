# Regras de negócio

As regras do DotWizer num lugar só, conferidas em 13/11/2026. Cada regra traz a fonte entre parênteses. Regras.md e Plano.md ficam no Obsidian, em `dotwize/`. "Código" quer dizer que a regra está implementada, mas nenhuma decisão escrita a cobre.

O detalhe de cada tela e de cada caso de uso do jogo, com chamadas e erros, fica em [`telas`](telas) e [`jogo`](jogo). O que está em aberto fica em [PENDENTE.md](PENDENTE.md).

## Conta e cadastro

### Login
- Entrada por e-mail e senha ou por código de 6 dígitos enviado ao e-mail, na web e no celular. Apple quando o app for publicado no iPhone.
- "Cadastre-se" pede e-mail e senha de 8 caracteres ou mais, depois os dados pessoais e, por último, o código de 6 dígitos enviado ao e-mail. A senha e os dados só são gravados depois do código.
- Quem entra pelo código com um e-mail novo também ganha uma conta, sem senha, e pode criar a senha em Configurações, Segurança, "Alterar senha".
- Quem esqueceu a senha confirma o e-mail com um código de 6 dígitos e cria outra antes de entrar. Com a conta aberta, a senha só é alterada em Configurações, Segurança, "Alterar senha".

### Cadastro
- Só maiores de 18 anos. A data de nascimento é pedida no cadastro e menores são bloqueados. (Plano.md, «Decisões», Idade)
- O cadastro pede nome completo, CPF, data de nascimento, celular e apelido. Não tem foto, que fica para o perfil. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- Nome completo, CPF e nascimento são pedidos uma vez e travam ao salvar, porque o saque vai para a conta no CPF da pessoa. Antes de travar, há uma tela de conferência, que avisa que os dados pessoais não poderão ser alterados. (Plano.md, «Decisões», Cadastro; cliente, 02/11/2026)
- Um CPF por conta, com os dígitos verificadores conferidos. (Plano.md, «Decisões», Cadastro)
- Nome completo de 1 a 100 caracteres, sem exigir sobrenome. (Lucas, 04/11/2026)
- Apelido de 3 a 15 caracteres, com letras (inclusive acento e ç), números, espaço e símbolos do teclado, sem emoji. Não precisa ser único. Apelido já gravado fora da regra continua valendo até a pessoa salvar outro. (Lucas, 04/11, 06/11 e 08/11/2026)
- Para entrar em qualquer partida, inclusive no treino com robôs, o cadastro precisa estar completo. Contas sem CPF vão para o cadastro ao entrar. (Regras.md, «Tipos de partida»; Plano.md, fatia 2)

### Perfil
- Podem mudar: foto, apelido, celular e endereço. Nome, CPF e nascimento aparecem sem edição, com o CPF mascarado. (Plano.md, fatia 2, Perfil)
- O e-mail aparece só para leitura. (Plano.md, «Cortes do Lucas (05/11/2026)»)
- Celular obrigatório no cadastro, de qualquer país, com o código do país e sem confirmação por SMS. Pode ser alterado no perfil.
- Endereço opcional: CEP, rua, número, complemento, bairro, cidade e UF. O CEP preenche o resto pelo ViaCEP. (Cliente, 11/11/2026; Lucas, 11/11/2026)
- Foto escolhida no seletor do próprio aparelho. Até chegarem os bonecos da cliente, quem não tem foto aparece com a inicial do nome. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)

### Excluir conta
- Excluir a conta desativa a conta e mantém o extrato. (Plano.md, «Decisões», Excluir conta)
- O CPF continua preso à conta desativada, e a exclusão é recusada enquanto a pessoa tem uma partida aberta. (Lucas, 04/11/2026)

## Tipos de partida

### Mesas
Existem 7 mesas, cada uma com um saldo mínimo e um valor do ponto. O saldo mínimo é requisito para sentar. (Regras.md, «Mesas e saldo mínimo») Quando a partida começa, cada jogador paga a entrada. (Lucas, 21/12/2026)

| Mesa | Saldo mínimo | Valor do ponto |
|---|---|---|
| 1 | 1.000 fichas | 1 ficha |
| 2 | 5.000 | 5 |
| 3 | 10.000 | 10 |
| 4 | 20.000 | 20 |
| 5 | 50.000 | 50 |
| 6 | 100.000 | 100 |
| 7 | 200.000 | 200 |

No app, a mesa se chama pelo mínimo dela ("1.000 pontos", com "Mín. 1.000 fichas" embaixo), sem número nem a palavra aposta. O valor do ponto não aparece no nome, porque confundia. (Cliente, 09/11/2026; Lucas, 10/11/2026 e 20/12/2026)

### Online
- Vale fichas da carteira, numa das 7 mesas, com 4 lugares. Usa só o coringão. (Regras.md, «Tipos de partida»)
- Com 3 pessoas sentadas começa uma contagem de 10 s, e ao fim dela a partida começa. Se a 4ª pessoa senta, os 10 s recomeçam. A contagem para se a mesa cair para 2. (Regras.md, «Tipos de partida»; Lucas, 20/12/2026)
- A lista de mesas mostra quem espera em cada uma, com apelido e foto, nunca o nome completo, e se atualiza sozinha a cada 5 s. (Plano.md, «Decisões», Partida online; Lucas, 10/11/2026)
- Ao tocar numa mesa, o app pede confirmação, e a pessoa espera na própria lista de mesas. Nos primeiros 30 s ela não pode sair: recarregar a página ou fechar o app não tira da mesa nem zera a contagem. Depois dos 30 s, ou durante os 10 s antes da partida, o Sair fica liberado. Quem perde a conexão depois dos 30 s tem 10 s para voltar. (Cliente, 09/11/2026; Lucas, 10/11/2026 e 20/12/2026)
- Se duas pessoas tentam o último lugar, a segunda abre outra sala na mesma mesa. (Lucas, 04/11/2026)

### Treino com robôs
- Só treino, sem mexer nas fichas da carteira. Todos, inclusive os robôs, começam com 1.000 fictícias e, a cada rodada, quem perdeu paga 1 por ponto que ficou na mão a quem bateu. O valor só existe dentro da partida.
- O jogador escolhe de 3 a 6 jogadores e o coringa: só o coringão ou também o coringa de vida (no app, "Coringa" e "Coringa de vira"). (Cliente, 02/11/2026 e 11/11/2026)
- Os robôs jogam completo: compram do monte ou pegam o descarte quando ele serve, baixam jogos, encaixam cartas, trocam o coringa, descartam a carta que menos ajuda e batem, na vez deles ou fora dela. Fazem uma ação por vez e esperam 3 s antes de bater fora da vez.

### Com amigos
- Sala privada, aberta por link ou pelo código de 6 caracteres, sem 0, O, 1 e I. Não aparece na lista de mesas. (Cliente, 11/11/2026; Lucas, 11/11/2026)
- A sala tem 4 lugares. Quem cria escolhe o coringa (como no treino) e uma das 7 mesas. (Lucas, 12/11/2026 e 20/12/2026)
- Não vale fichas da carteira: todos começam com o saldo mínimo da mesa escolhida, as fichas passam entre os jogadores só dentro da partida, e não há bônus de vitória nem saldo mínimo para entrar. O resultado de cada um fica gravado para o ranking. (Lucas, 12/11/2026)
- A partida começa quando entra a 4ª pessoa ou quando o dono toca em Começar, com pelo menos 3. Se o dono sai, o próximo da mesa vira dono. Não há bloqueio de 30 s no Sair. (Lucas, 12/11/2026)
- Quem cai guarda o lugar e volta, como na mesa online. (Lucas, 11/11/2026)
- **Acerto por Pix:** só para contas com a flag `pix_settlement` ligada no banco. Quem cria a sala digita os reais por ponto. Todos precisam da flag: quem entra sem ela faz a sala perder o Pix, e quem tem a flag sem chave Pix cadastrada não entra. No fim, o app mostra quem paga quanto a quem, com o menor número de Pix, cada um com o Pix Copia e Cola e o QR na chave CPF de quem recebe. Nenhum dinheiro passa pelo app. (Lucas, 13/11/2026)

### Uma partida por vez
- Quem perde a conexão ou recarrega a página volta ao jogo ativo: o app pergunta ao servidor do jogo se a conta tem um lugar, em qualquer aparelho. (Lucas, 21/12/2026)
- Uma conta ocupa um lugar só. Enquanto a partida de alguém não acaba, essa pessoa não entra em outra, nem no treino; ao tentar, o app oferece voltar à partida em andamento. Quem foi eliminado fica livre. (Regras.md, «Quem cai ou sai»; Plano.md, «Feito»)

## Regras do jogo

### Baralho e distribuição
- 2 baralhos de 52 cartas e 4 coringas, num total de 108 cartas. Cada jogador recebe 9 cartas; ao comprar fica com 10 e descarta uma. (Regras.md, «Baralho e distribuição»)
- Quando o monte acaba, o descarte é embaralhado e vira o novo monte; só a última carta descartada fica aberta. Se o monte e o descarte acabarem, a rodada termina sem batida. (Regras.md, «Baralho e distribuição»)

### Mesa e turnos
- A cada rodada, quem dá as cartas é o próximo à esquerda, pulando quem está fora da partida e quem foi eliminado. Começa quem está à esquerda de quem deu, e a vez passa sempre para a esquerda. (Regras.md, «Mesa e turnos»)
- Cada jogador tem 30 s na vez. Se o tempo acaba, o jogo compra do monte (se ele ainda não comprou) e descarta uma carta aleatória entre as que podem ser descartadas, sem baixar, encaixar nem bater. Se nenhuma carta pode ser descartada, passa a vez. Se a pessoa já tinha baixado tudo e sobrou uma carta, esse descarte vale como batida. (Cliente, 02/11/2026)
- Quem está offline tem 3 s na vez, e o jogo faz o mesmo movimento por ele. (Regras.md, «Mesa e turnos»)

### Coringas
- **Coringão:** os 4 coringas do baralho, em toda partida. (Regras.md, «Coringas»)
- **Coringa de vida** ("Coringa de vira" no app), se escolhido no treino ou na sala com amigos: no começo da rodada vira-se uma carta, e valem como coringa as cartas seguintes na sequência, nos dois naipes da cor da virada. Rei virado faz o ás ser coringa. Coringão virado volta para o fundo do monte e vira-se outra. (Regras.md, «Coringas»; Lucas, 04/11/2026)
- O coringa de vida vale como o coringão em tudo e é sempre coringa: não entra numa trinca como carta comum e, numa sequência do próprio naipe, conta no limite de 2 coringas. (Lucas, 04/11/2026)
- O coringa nunca pode ser descartado. (Regras.md, «Descarte»)

### Valor das cartas
- Coringa 20 pontos, inclusive solto na mão; ás 15; valete, dama e rei 10; de 2 a 10, o próprio número. (Regras.md, «Valor das cartas»)

### Descarte e compra
- Na sua vez, você só pode pegar o descarte do jogador anterior, e só para usar a carta num jogo na mesma hora. Quem tem uma carta só na mão não pode pegar do descarte. (Regras.md, «Descarte»)
- Não pode descartar uma carta que encaixa num jogo da mesa, inclusive no lugar de um coringa. (Regras.md, «Descarte»)

### Jogos
- Pode baixar jogos em qualquer vez sua, depois de comprar e antes de descartar, sem rodada mínima. (Regras.md, «Baixar jogos»)
- **Trinca:** cartas do mesmo valor, que começa com 3 ou 4 naipes diferentes. Depois de baixada, aceita repetidas de um naipe que já está nela, mas não a do naipe que falta. (Regras.md, «Trincas»)
- **Sequência:** o ás vale alto ou baixo (A-2-3 e Q-K-A), sem dar a volta (K-A-2 não vale). (Regras.md, «Sequências»)
- Ao trocar um coringa da mesa pela carta verdadeira, o coringa não volta para a mão: vai na hora para outro jogo ou começa um novo, e só fica na ponta se for a jogada da batida. (Regras.md, «Sequências»)

### Batida
- Bate quem fica sem cartas, descartando a última ou jogando todas na mesa. (Regras.md, «Batida»)
- Bater fora da vez só vale com a carta do descarte que o jogador da vez não quis, usada para bater a mão inteira de uma vez. Quando ele compra do monte, a carta fica livre para qualquer outro, menos quem a descartou. (Regras.md, «Batida»)
- Blefe é anunciar a batida e não conseguir fechar todos os jogos. Quem blefa não leva pontos; a única penalidade é não poder mais bater fora da vez naquela rodada. (Regras.md, «Batida»)

### Monte acabou sem batida
- Vence a rodada quem tem a menor pontuação acumulada; os outros somam os pontos da mão e pagam a ele. Empate: vence quem tem menos pontos na mão nesta rodada e, depois, quem está mais perto de quem deu as cartas, contando da esquerda dele. Isso não encerra a partida. (Regras.md, «Monte acabou sem batida»)

### Passou de 100 e volta
- Com exatamente 100 pontos, o jogador continua. (Regras.md, «Passou de 100 e volta»)
- Se sobrarem dois ou mais com até 100, quem passou pode voltar sem custo, com a maior pontuação entre os que ficaram. Tem 15 s para decidir; sem resposta, volta. Quem está offline volta sozinho. (Regras.md, «Passou de 100 e volta»)
- Quem não volta é eliminado e fica livre para outra partida. A partida segue, mesmo com 2 jogadores. (Regras.md, «Passou de 100 e volta»)

### Fim da partida
- Termina quando só um jogador fica com até 100 pontos, e ele vence. Quem está fora da partida conta, com a pontuação que tinha; se o vencedor estiver fora da partida, vence sem bônus. (Regras.md, «Fim da partida»)
- Se a partida cai por falha nossa (API fora do ar, servidor do jogo caiu ou reiniciou), acaba sem vencedor: valem as rodadas já pagas, a rodada em andamento não conta e ninguém leva bônus. (Regras.md, «Fim da partida»)

### Quem cai ou sai
- Quem perde a conexão tem 2 minutos para voltar e segue na mesma rodada. O app volta sozinho para a partida, inclusive ao ser reaberto. (Regras.md, «Quem cai ou sai»; cliente, 02/11/2026)
- Quem sai de vez (pelo Sair ou por não voltar em 2 minutos) termina a rodada em andamento e, da seguinte em diante, fica fora da partida. Enquanto está offline, o jogo joga por ele e ele paga e recebe normalmente. (Regras.md, «Quem cai ou sai»; cliente, 02/11/2026)
- Quem está fora da partida pode voltar a qualquer momento enquanto ela existir, inclusive de outro aparelho, com a pontuação que tinha e sem precisar do saldo mínimo. (Regras.md, «Quem cai ou sai»)
- Se sobrar uma pessoa só em jogo, a partida acaba no fim da rodada, e ela vence sem bônus. Se todos saírem, o jogo termina a rodada, paga e a partida acaba sem vencedor. (Regras.md, «Quem cai ou sai»)

## Fichas

### Por rodada
- Pontuação do jogo e saldo de fichas são separados, e não existe pote. (Regras.md, «Fichas por rodada»)
- Quem bateu não paga. Cada um dos outros paga os pontos que ficaram na mão vezes o valor do ponto da mesa, e quem bateu recebe a soma do que foi pago. Quem está fora da partida não paga nem recebe. (Regras.md, «Fichas por rodada»)

### Déficit
- Ninguém é eliminado por chegar a zero fichas. Quem deve mais do que tem paga só o que tem, e o resto vira déficit naquela partida, abatido dos ganhos dele mais tarde, na mesma partida. O valor abatido fica com a casa. (Regras.md, «Saldo zerado e déficit»)
- A carteira nunca fica negativa, e nenhuma dívida passa para a próxima partida. (Regras.md, «Saldo zerado e déficit» e «Histórico da partida»)

### Entrada e bolo
- Na partida online, cada jogador paga 10% do mínimo da mesa quando a partida começa: 100 na mesa de 1.000, e a mesa mostra 900. Paga uma vez só, mesmo voltando depois de passar de 100. (Lucas, 21/12/2026; código: `tableAnte`)
- O vencedor da partida leva o total das entradas, também quando vence porque os outros saíram. Quem saiu ou foi eliminado perde a entrada.
- Partida sem vencedor devolve a entrada a todos.
- Treino e sala com amigos não têm entrada.

### Bônus
- **Vitória:** o vencedor recebe da casa 10 vezes o valor do ponto da mesa, registrado à parte. Não há bônus quando ele vence porque os outros saíram, quando está fora da partida, nem quando a partida cai por falha nossa. (Regras.md, «Bônus de vitória»)
- **Diário:** 100 fichas, uma vez por dia do calendário de Brasília, com resgate manual. Substitui as fichas grátis de cadastro. (Plano.md, «Decisões», Bônus diário)

### Nível, pontos e ranking
- **Pontos:** 10 por bônus diário resgatado, 20 por partida terminada e mais 30 para quem vence. Valem as partidas online e com amigos; o treino não conta. (Lucas, 20/12/2026; código: `ACTIVITY_POINTS`)
- **Nível:** todos começam no 1. Sobe 1 a cada 5 dias seguidos com o bônus resgatado e pelo menos uma partida terminada no mesmo dia, pelo calendário de Brasília. Pular um dia zera a sequência, e o nível nunca cai. (Lucas, 20/12/2026; código: `LEVEL_STREAK_DAYS`)
- **Ranking:** geral, de todos os tempos, por pontos, só com contas ativas e cadastro completo. Empate divide a posição. O menu mostra só a posição da própria pessoa; a tela de nível lista os 50 primeiros, com apelido, foto e pontos. (Lucas, 20/12/2026)
- Partida que acaba antes da primeira rodada não conta.

### Histórico
- Cada partida guarda, por jogador, o saldo inicial, os pagamentos, os recebimentos, o déficit, o bônus de vitória, o resultado e o saldo final. O saldo final de quem foi eliminado é o do momento da eliminação. (Regras.md, «Histórico da partida»)

## Pagamentos

- **Compra:** só por Pix, sem cartão por enquanto. (Plano.md, «Decisões», Compra de fichas)
- O app mostra o QR Code e o Pix Copia e Cola, e a compra confirma sozinha quando o pagamento cai. Até existir o provedor real, a compra é simulada: ao tocar em Comprar, as fichas entram na hora, sem QR Code e sem cobrar nada. (Cliente, 11/11/2026; Lucas, 11/11/2026 e 20/12/2026)
- Cada compra vai de 1.000 a 200.000 fichas. (Código: `CHIP_PURCHASE_MINIMUM` e `MAX_CHIPS_PER_PURCHASE`)
- **Saque:** por Pix, só para chave do tipo CPF, preenchida com o CPF do cadastro. Cadastrar a chave vale como aceite. O pedido de saque ainda não existe. (Plano.md, «Decisões», Saque, e fatia 2)
- **Dados bancários:** banco, agência, conta com dígito e tipo (corrente ou poupança), sempre numa conta no CPF do jogador. O banco vem de uma lista curta, com "Outro banco". (Cliente, 11/11/2026; Lucas, 12/11/2026)

## Políticas

- **Privacidade na mesa:** os outros jogadores veem só o apelido e a foto, nunca o nome completo. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- **Limites de uso:** cada IP pode fazer 120 chamadas por minuto à API e entrar em salas do jogo 30 vezes por minuto. (Código: `RATE_LIMIT_MAX` e `entryLimit`)
- **Testes antes das lojas:** há autorização para testar compra e saque por Pix antes de publicar. (Plano.md, «Decisões», Saque)
- **Lojas:** com saque, o app passa a ser jogo a dinheiro (Apple 5.3.3 e a política do Google para jogos com dinheiro). Publicar pede parecer jurídico, licença, CNPJ e as contas de desenvolvedor da empresa. (Plano.md, «Em aberto» e «Antes de publicar nas lojas»)
- **Fora por enquanto:** som, vibração, chat, assistir partidas, grupo do WhatsApp e fichas por vídeo. (Plano.md, «Decisões» e fatia 2)
