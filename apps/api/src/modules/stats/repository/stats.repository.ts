import type { DatabaseClient } from "../../../common/database/database-client.ts";

export interface PlayedMatchRecord {
  matchId: string;
  mode: "online" | "friends";
  table: number;
  finishedAt: Date;
  won: boolean;
  result: number;
}

interface UserInput {
  userId: string;
}

export class StatsRepository {
  private readonly client: DatabaseClient;

  constructor({ client }: { client: DatabaseClient }) {
    this.client = client;
  }

  async listOnlineMatches({ userId }: UserInput): Promise<PlayedMatchRecord[]> {
    const rows = await this.client.matchPlayer.findMany({
      where: { userId, match: { status: "FINISHED", lastRound: { gt: 0 } } },
      select: { matchId: true, result: true, winBonus: true, match: { select: { tableId: true, winnerId: true, finishedAt: true } } },
    });
    return rows.flatMap(({ matchId, result, winBonus, match: { tableId, winnerId, finishedAt } }) =>
      finishedAt ? [{ matchId, mode: "online" as const, table: tableId, finishedAt, won: winnerId === userId, result: result + winBonus }] : [],
    );
  }

  async listFriendsMatches({ userId }: UserInput): Promise<PlayedMatchRecord[]> {
    const rows = await this.client.friendsMatchPlayer.findMany({
      where: { userId },
      select: { matchId: true, result: true, match: { select: { tableId: true, winnerId: true, finishedAt: true } } },
    });
    return rows.map(({ matchId, result, match: { tableId, winnerId, finishedAt } }) => ({
      matchId,
      mode: "friends",
      table: tableId,
      finishedAt,
      won: winnerId === userId,
      result,
    }));
  }
}
