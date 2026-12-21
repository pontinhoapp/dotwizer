import { z } from "zod";

export const progressResponseSchema = z.object({
  points: z.number().int().min(0).describe("Pontos de atividade: bônus diário resgatado, partida jogada e vitória."),
  level: z.number().int().min(1).describe("Nível da conta. Sobe 1 a cada 5 dias seguidos completos e nunca cai."),
  streakDays: z.number().int().min(0).describe("Dias seguidos completos até hoje, ou até ontem enquanto o dia de hoje não estiver completo."),
  playedToday: z.boolean().describe("Verdadeiro quando a conta já terminou uma partida hoje (dia de Brasília)."),
  position: z.number().int().min(1).nullable().describe("Posição no ranking geral, ou nula quando a conta não tem cadastro completo."),
  players: z.number().int().min(0).describe("Contas no ranking."),
});
export type ProgressResponse = z.infer<typeof progressResponseSchema>;

export const rankingPlayerSchema = z.object({
  position: z.number().int().min(1).describe("Posição no ranking. Empate divide a posição."),
  nickname: z.string().describe("Apelido no jogo."),
  photoUrl: z.string().nullable().describe("URL pública da foto, ou nulo quando a conta não tem foto."),
  points: z.number().int().min(0).describe("Pontos de atividade."),
  isMe: z.boolean().describe("Verdadeiro na linha da própria conta."),
});
export type RankingPlayer = z.infer<typeof rankingPlayerSchema>;

export const rankingResponseSchema = z.object({
  players: z.array(rankingPlayerSchema).describe("Os 50 primeiros e, quando está depois deles, a própria conta no fim."),
});
export type RankingResponse = z.infer<typeof rankingResponseSchema>;
