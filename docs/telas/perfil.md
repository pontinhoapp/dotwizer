# Perfil

Aberto pelo menu (Perfil). Mostra a foto, o apelido e as fichas; um card por categoria, que abre a própria tela: Informações pessoais (`/personal-info`), Estatísticas (`/stats`), Extrato (`/statement`) e Configurações (`/settings`); e o Sair e o Excluir conta. Informações pessoais traz nome, CPF mascarado, nascimento e e-mail, só para leitura e com cadeado, e o celular e o endereço, este opcional, com "Alterar". (Lucas, 20/12/2026)

Código: `apps/mobile/src/app/profile.tsx`, `apps/mobile/src/app/personal-info.tsx` e `apps/mobile/src/features/profile/` (`ProfileScreen.tsx`, `PersonalInfoScreen.tsx`, `ProfileSheets.tsx`, `AddressSheet.tsx`, `useProfileUpdate.ts` e `useDeleteAccount.ts`); na API, `apps/api/src/modules/profile/` e `apps/api/src/modules/auth/auth.service.ts`.

## Chamadas

| Ação | Chamada | Sucesso |
|---|---|---|
| Abrir | `GET /profile` (do cache do guard) e `GET /wallet` | Mostra o perfil e o saldo. |
| Trocar foto | Seletor do próprio aparelho (no navegador do celular, com fototeca, câmera e arquivos), `POST /profile/photo-upload`, `PUT` do arquivo na URL assinada e `PATCH /profile` com `{ photoPath }` | A foto nova aparece. Sem foto, o avatar mostra a inicial do apelido. |
| Editar apelido | `PATCH /profile` com `{ nickname }` | A folha fecha e o apelido novo aparece. |
| Alterar celular | `PATCH /profile` com `{ phone }`, com `+` e o código do país | A folha fecha e o celular aparece formatado. |
| Alterar endereço | O CEP com 8 dígitos consulta `https://viacep.com.br/ws/{cep}/json/` e preenche rua, bairro, cidade e UF; depois `PATCH /profile` com `{ address }` | A folha fecha e o endereço aparece resumido. Se o ViaCEP falhar, aparece "CEP não encontrado" e os campos ficam livres. |
| Alterar senha, em Configurações, Segurança (`/security`) | `supabase.auth.updateUser({ password })`; se o Supabase pedir confirmação (`reauthentication_needed`), `supabase.auth.reauthenticate()` manda um código por e-mail e a troca vai com `{ password, nonce }` | A folha fecha. Depois disso dá para entrar com e-mail e senha, e o código por e-mail continua valendo. |
| Remover endereço | `PATCH /profile` com `{ address: null }` | O endereço volta a "—". |
| Sair | `supabase.auth.signOut()` | Volta ao login, sem confirmação. |
| Excluir conta | `DELETE /profile`, depois `supabase.auth.signOut()` | A API responde 204 e o app volta ao login. |

- O e-mail não muda pelo app. A API acompanha o e-mail do token: a cada chamada, se ele for diferente do banco, ela grava o do token (`authenticateToken`).
- O app só liga o "Salvar" do celular com um número válido para o país (`phoneSchema`, o mesmo da API), e o do apelido com o campo não vazio.

## Erros

Os erros que valem para toda rota estão em [erros comuns](erros-comuns.md).

| Código da API | Status | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|---|
| `profileNotFound` | 404 | A conta não existe ao ler o perfil. Não deve acontecer, porque a autenticação cria a conta. | Aviso de perfil não carregado com "Tentar de novo". | `profile.loadFailed` |
| `photoNotOwned` | 422 | O `photoPath` não é da pasta da conta. É bug do app, porque ele manda o caminho que a API deu. | Aviso genérico na tela. | `errors.generic` |
| `validationFailed` | 400 | Apelido, celular ou foto fora do contrato, ou um campo travado no corpo. O app confere antes. | Erro genérico na folha. | `errors.generic` |
| `playerAlreadyInMatch` | 409 | A conta está numa partida em andamento ao excluir. | Erro na folha de excluir; a conta continua ativa. | `lobby.openMatch` |

### Falhas sem resposta útil

| Falha | Quando | Tratamento no app | Chave do texto |
|---|---|---|---|
| sem conexão ao ler o perfil | `GET /profile` falhou ao reler. | Aviso com "Tentar de novo". | `profile.loadFailed` |
| sem conexão ao salvar | `PATCH /profile` ou `DELETE /profile` falhou por rede ou tempo. | Erro na folha, que fica aberta. | `errors.unreachable` |
| tipo de foto | A galeria devolveu um tipo fora de JPEG, PNG ou WebP. | Aviso na tela. | `profile.invalidPhotoType` |
| envio da foto | O `PUT` do arquivo na URL assinada falhou. | Aviso na tela. | `profile.photoUploadFailed` |

## Regra

- No perfil: foto da galeria ou boneco padrão; apelido e fichas numa parte separada; nome, CPF e nascimento sem edição; e-mail e celular; Sair e Excluir conta. (Plano.md, fatia 2, Perfil)
- O CPF aparece mascarado e o Sair não pede confirmação. Até chegarem os bonecos da cliente, a foto mostra a inicial do nome. (Plano.md, fatia 2, «Decisões do Lucas (04/11/2026)»)
- Sem troca de e-mail nesta fatia: no perfil, o e-mail aparece só para leitura. O celular é obrigatório no cadastro e validado pelo formato do país. (Plano.md, fatia 2, «Cortes do Lucas (05/11/2026)»)
- Celular sem confirmação por SMS. (Plano.md, «Decisões», Contato)
- Apelido editável. (Lucas, 04/11/2026, plano da fatia 2 aprovado: "segue as sugestões") A regra de 3 a 15 caracteres, sem emoji, é a mesma do cadastro. (Lucas, 06/11/2026 e 08/11/2026)
- Excluir a conta desativa e mantém o extrato. (Plano.md, «Decisões», Excluir conta) A exclusão não solta o CPF e é recusada com partida aberta. (Lucas, 04/11/2026, plano da fatia 2 aprovado)
- O `DELETE /profile` trava a linha da conta antes de conferir a partida aberta, como o começo de partida faz. É comportamento do código.

- Endereço opcional, com CEP, rua, número, complemento (pode ficar vazio), bairro, cidade e UF; o CEP preenche o resto pelo ViaCEP. O e-mail continua só para leitura. (Cliente, 11/11/2026; Lucas, 11/11/2026: "CEP preenche o resto")

- Senha com 8 caracteres ou mais, criada no "Cadastre-se" ou em Configurações, Segurança, "Alterar senha", e trocada ali ou em "Esqueci minha senha", no login. O login aceita e-mail e senha (`signInWithPassword`) ou o código por e-mail.

## Testes

- `apps/api/src/modules/profile/profile.routes.spec.ts`: apelido e celular sem mexer no cadastro, campos travados e celular sem o código do país recusados, foto enviada e mostrada, foto de outra pasta, e-mail que acompanha o token, exclusão que desativa e guarda o CPF, e exclusão recusada com partida aberta.
- `apps/api/src/modules/profile/profile.service.spec.ts`: `update` com apelido, celular e foto, e os caminhos de foto recusados.
- `apps/api/src/modules/auth/auth.service.spec.ts`: o e-mail do token grava quando mudou e não grava quando é igual.
- `packages/api-contract/test/contract.test.ts`: formato do celular e os campos aceitos no `PATCH`.
- Sem teste automático: a tela do app.
