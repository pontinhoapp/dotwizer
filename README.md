# Pontinho

Jogo de cartas online: app em Expo, API em Fastify e servidor de jogo em Colyseus.

## Requisitos

- Node 22.18 ou mais
- Docker aberto

## Configurar (só na primeira vez)

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/game/.env.example apps/game/.env.development
cp apps/mobile/.env.example apps/mobile/.env.local
```

Preencha:

- **`SERVICE_TOKEN`**: o mesmo valor na API e no jogo, com 32 caracteres ou mais. A API recusa o valor do exemplo. Gere com `openssl rand -hex 32`.
- **Supabase**: URL e chave `service_role` na API; URL e chave `anon` no app. Ficam em Project Settings → API Keys.
- **`DEV_LOGIN_SECRET`** (opcional): acrescente em `apps/api/.env`, com 32 caracteres ou mais, para liberar as contas de teste na tela de login.

## Rodar

Banco e migrações:

```bash
docker compose -f apps/api/docker-compose.yml up -d --wait
npm run prisma:migrate:deploy --workspace @pontinho/api
```

Depois, um terminal para cada, nesta ordem:

```bash
npm run dev --workspace @pontinho/api
npm start --workspace @pontinho/game
npm run web --workspace @pontinho/mobile
```

| Parte | Endereço |
|---|---|
| App web | http://localhost:8081 |
| API | http://localhost:3000 |
| Jogo | http://localhost:2567 |

No celular físico, troque `localhost` pelo IP do computador nas URLs da API e do jogo em `apps/mobile/.env.local`.

Para parar, use `Ctrl+C` em cada terminal e:

```bash
docker compose -f apps/api/docker-compose.yml stop
```

## Testes

```bash
npm run typecheck
npm run lint
npm test
```

**Atenção:** `npm test` apaga os dados do banco local, que é o mesmo do desenvolvimento.

## Documentação

[Índice](docs/README.md) · [Regras de negócio](docs/BUSINESS-RULES.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Deploy](docs/DEPLOY.md) · [Pendente](docs/PENDENTE.md)
