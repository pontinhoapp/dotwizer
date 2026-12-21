import { z } from "zod";
import { chipsSchema, isoDateSchema, isoDateTimeSchema, matchIdSchema } from "./common.ts";

export const statementRoundSchema = z.object({
  number: z.number().int().describe("Número da rodada."),
  amount: chipsSchema.describe("Fichas ganhas ou pagas na rodada, já com o abatimento do déficit."),
});

export const statementItemSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("dailyBonus"), amount: chipsSchema, createdAt: isoDateTimeSchema }),
  z.object({ kind: z.literal("purchase"), amount: chipsSchema, createdAt: isoDateTimeSchema }),
  z.object({
    kind: z.literal("match"),
    amount: chipsSchema.describe("Total da partida no dia."),
    createdAt: isoDateTimeSchema.describe("Primeiro lançamento da partida no dia."),
    matchId: matchIdSchema,
    number: z.number().int().min(1).describe("Ordem da partida no dia, a partir de 1."),
    table: z.number().int().describe("Mesa da partida."),
    rounds: z.array(statementRoundSchema).describe("Rodadas, na ordem em que aconteceram."),
    ante: chipsSchema.describe("Entrada na partida, negativa quando paga e zero quando devolvida ou cobrada em outro dia."),
    pot: chipsSchema.describe("Bolo do vencedor, ou zero."),
    winBonus: chipsSchema.describe("Bônus de vitória, ou zero."),
  }),
]);
export type StatementItem = z.infer<typeof statementItemSchema>;

export const statementDaySchema = z.object({
  day: isoDateSchema.describe("Dia do calendário de Brasília."),
  amount: chipsSchema.describe("Soma do dia."),
  items: z.array(statementItemSchema).describe("Movimentos do dia, do mais novo para o mais antigo."),
});
export type StatementDay = z.infer<typeof statementDaySchema>;

export const statementQuerySchema = z.strictObject({
  before: isoDateSchema.optional().describe("`nextBefore` da página anterior."),
});
export type StatementQuery = z.infer<typeof statementQuerySchema>;

export const statementResponseSchema = z.object({
  days: z.array(statementDaySchema).describe("Até 7 dias com movimento, do mais novo para o mais antigo."),
  nextBefore: isoDateSchema.nullable().describe("Valor de `before` da próxima página, ou nulo na última."),
});
export type StatementResponse = z.infer<typeof statementResponseSchema>;
