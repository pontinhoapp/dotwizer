import { ACTIVITY_POINTS } from "@pontinho/rules";
import { Prisma } from "../../../generated/prisma/client.ts";
import type { DatabaseClient } from "../../../common/database/database-client.ts";

export interface RankingRecord {
  points: number;
  position: number;
  players: number;
}

export interface RankedPlayerRecord {
  userId: string;
  nickname: string;
  photoPath: string | null;
  points: number;
  position: number;
}

interface UserInput {
  userId: string;
}

interface ListTopInput extends UserInput {
  limit: number;
}

const PLAYED_MATCHES = Prisma.sql`
  SELECT player.user_id, match.winner_id, to_char(match.finished_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS day
  FROM match_players player
  JOIN matches match ON match.id = player.match_id
  WHERE match.status = 'FINISHED' AND match.last_round > 0
  UNION ALL
  SELECT player.user_id, match.winner_id, to_char(match.finished_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS day
  FROM friends_match_players player
  JOIN friends_matches match ON match.id = player.match_id
`;

const CLAIMED_BONUSES = Prisma.sql`
  SELECT split_part(idempotency_key, ':', 2) AS user_id, split_part(idempotency_key, ':', 3) AS day
  FROM wallet_entries
  WHERE type = 'DAILY_BONUS' AND idempotency_key LIKE 'daily:%'
`;

const ACTIVITY = Prisma.sql`
  SELECT user_id::text, ${ACTIVITY_POINTS.match}::int + CASE WHEN winner_id = user_id THEN ${ACTIVITY_POINTS.win}::int ELSE 0 END AS points
  FROM (${PLAYED_MATCHES}) played
  UNION ALL
  SELECT user_id, ${ACTIVITY_POINTS.dailyBonus}::int AS points
  FROM (${CLAIMED_BONUSES}) claimed
`;

const RANKING = Prisma.sql`
  SELECT
    users.id,
    users.nickname,
    users.photo_path,
    COALESCE(totals.points, 0) AS points,
    (RANK() OVER (ORDER BY COALESCE(totals.points, 0) DESC))::int AS position,
    ROW_NUMBER() OVER (ORDER BY COALESCE(totals.points, 0) DESC, users.created_at, users.id) AS row_number,
    (COUNT(*) OVER ())::int AS players
  FROM users
  LEFT JOIN (SELECT user_id, SUM(points)::int AS points FROM (${ACTIVITY}) activity GROUP BY user_id) totals ON totals.user_id = users.id::text
  WHERE users.active AND users.full_name IS NOT NULL AND users.cpf IS NOT NULL AND users.birth_date IS NOT NULL AND users.nickname IS NOT NULL
`;

export class ProgressRepository {
  private readonly client: DatabaseClient;

  constructor({ client }: { client: DatabaseClient }) {
    this.client = client;
  }

  async findRanking({ userId }: UserInput): Promise<RankingRecord | null> {
    const [ranking] = await this.client.$queryRaw<RankingRecord[]>`
      SELECT points, position, players FROM (${RANKING}) ranking WHERE id = ${userId}::uuid
    `;
    return ranking ?? null;
  }

  listTop({ userId, limit }: ListTopInput): Promise<RankedPlayerRecord[]> {
    return this.client.$queryRaw<RankedPlayerRecord[]>`
      SELECT id AS "userId", nickname, photo_path AS "photoPath", points, position
      FROM (${RANKING}) ranking
      WHERE row_number <= ${limit}::int OR id = ${userId}::uuid
      ORDER BY row_number
    `;
  }

  async listPlayedDays({ userId }: UserInput): Promise<string[]> {
    const rows = await this.client.$queryRaw<{ day: string }[]>`
      SELECT DISTINCT day FROM (${PLAYED_MATCHES}) played WHERE user_id = ${userId}::uuid
    `;
    return rows.map(({ day }) => day);
  }

  async listClaimedDays({ userId }: UserInput): Promise<string[]> {
    const rows = await this.client.$queryRaw<{ day: string }[]>`
      SELECT day FROM (${CLAIMED_BONUSES}) claimed WHERE user_id = ${userId}
    `;
    return rows.map(({ day }) => day);
  }
}
