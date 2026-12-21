import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import { progressResponseSchema, rankingResponseSchema } from "@pontinho/api-contract";
import { APP_SECURITY, appErrors, TAGS } from "../../common/openapi/route-docs.ts";
import type { ProgressService } from "./progress.service.ts";

const getProgressSchema = {
  summary: "Ler o nível, os pontos e a posição no ranking",
  description:
    "Conta o bônus diário e as partidas terminadas, online e com amigos. O treino não conta. O dia é o do calendário de Brasília.",
  tags: [TAGS.progress],
  security: APP_SECURITY,
  response: { 200: progressResponseSchema, ...appErrors() },
};

const getRankingSchema = {
  summary: "Ler o ranking",
  description: "Os 50 primeiros por pontos e a própria conta. Mostra só apelido, foto e pontos dos jogadores.",
  tags: [TAGS.progress],
  security: APP_SECURITY,
  response: { 200: rankingResponseSchema, ...appErrors() },
};

export function progressRoutes({ service }: { service: ProgressService }): FastifyPluginAsyncZod {
  return async (app) => {
    app.get("/progress", { schema: getProgressSchema }, (request) => service.get({ userId: request.auth.userId }));
    app.get("/progress/ranking", { schema: getRankingSchema }, (request) => service.getRanking({ userId: request.auth.userId }));
  };
}
