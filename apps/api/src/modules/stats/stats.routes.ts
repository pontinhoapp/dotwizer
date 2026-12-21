import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import { statsResponseSchema } from "@pontinho/api-contract";
import { APP_SECURITY, appErrors, TAGS } from "../../common/openapi/route-docs.ts";
import type { StatsService } from "./stats.service.ts";

const getStatsSchema = {
  summary: "Ler as estatísticas do jogador",
  description: "Desempenho da própria conta nas partidas terminadas, somando online e com amigos. O treino não conta.",
  tags: [TAGS.progress],
  security: APP_SECURITY,
  response: { 200: statsResponseSchema, ...appErrors() },
};

export function statsRoutes({ service }: { service: StatsService }): FastifyPluginAsyncZod {
  return async (app) => {
    app.get("/stats", { schema: getStatsSchema }, (request) => service.get({ userId: request.auth.userId }));
  };
}
