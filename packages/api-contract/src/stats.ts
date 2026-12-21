import { z } from "zod";
import { chipsSchema, isoDateTimeSchema, matchIdSchema } from "./common.ts";

export const playedMatchSchema = z.object({
  matchId: matchIdSchema,
  mode: z.enum(["online", "friends"]).describe("Partida online ou com amigos."),
  table: z.number().int().describe("Mesa da partida."),
  finishedAt: isoDateTimeSchema,
  won: z.boolean().describe("Verdadeiro quando a conta venceu a partida."),
  result: chipsSchema.describe("Fichas ganhas ou perdidas na partida, com o bônus de vitória. Com amigos, as fichas valem só dentro da partida."),
});
export type PlayedMatch = z.infer<typeof playedMatchSchema>;

export const statsResponseSchema = z.object({
  matches: z.number().int().min(0).describe("Partidas terminadas, online e com amigos."),
  wins: z.number().int().min(0).describe("Partidas vencidas."),
  winStreak: z.number().int().min(0).describe("Vitórias seguidas até a última partida."),
  bestWinStreak: z.number().int().min(0).describe("Maior número de vitórias seguidas."),
  recentMatches: z.array(playedMatchSchema).describe("As 10 últimas partidas, da mais nova para a mais antiga."),
});
export type StatsResponse = z.infer<typeof statsResponseSchema>;
