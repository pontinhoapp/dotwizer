# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

Setup e execução local: [README.md](README.md). Rode tudo a partir da raiz.

```bash
npm run typecheck
npm run lint
npm test --workspace @pontinho/rules
npm test --workspace @pontinho/rules -- --grep "nome do teste"
npm run prisma:migrate --workspace @pontinho/api -- --name nome_da_migracao
npm run check:bundle --workspace @pontinho/mobile
```

Os testes da API exigem o Postgres do Docker e apagam os dados do banco local de desenvolvimento. O `npm test` da raiz inclui esses testes.

## Mapa

- `apps/mobile` (Expo): imports só no sentido `shared → features → app`; uma feature não importa outra. Textos em `src/messages`.
- `apps/api` (Fastify, Prisma): cada módulo separa rotas, serviço e repositório; a montagem fica em `src/container.ts`. O lint proíbe comentários e, fora dos testes, funções com mais de 20 linhas e apagar registros.
- `apps/game` (Colyseus): salas em `src/rooms`; fala com a API só por `/internal`, com `SERVICE_TOKEN`.
- `packages`: `rules` (regras puras do jogo), `protocol` (estado da sala, app e jogo) e `api-contract` (schemas das rotas e códigos de erro). São consumidos direto do TypeScript, sem build. `protocol` e `game` usam zod 3; `api` e `api-contract`, zod 4.

## Documentação

Índice em [docs/README.md](docs/README.md): [regras de negócio](docs/BUSINESS-RULES.md), [arquitetura](docs/ARCHITECTURE.md), [deploy](docs/DEPLOY.md), [pendente](docs/PENDENTE.md), `docs/jogo` e `docs/telas`. Um teste do `api-contract` confere as tabelas de erro em `docs/`.
