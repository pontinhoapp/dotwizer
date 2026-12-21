import type { StatsResponse } from "@pontinho/api-contract";
import type { StatsRepository } from "./repository/stats.repository.ts";

const RECENT_MATCHES = 10;

function winStreaks({ results }: { results: boolean[] }): { winStreak: number; bestWinStreak: number } {
  let winStreak = 0;
  let bestWinStreak = 0;
  for (const won of results) {
    winStreak = won ? winStreak + 1 : 0;
    bestWinStreak = Math.max(bestWinStreak, winStreak);
  }
  return { winStreak, bestWinStreak };
}

export class StatsService {
  private readonly statsRepository: StatsRepository;

  constructor({ statsRepository }: { statsRepository: StatsRepository }) {
    this.statsRepository = statsRepository;
  }

  async get({ userId }: { userId: string }): Promise<StatsResponse> {
    const [online, friends] = await Promise.all([
      this.statsRepository.listOnlineMatches({ userId }),
      this.statsRepository.listFriendsMatches({ userId }),
    ]);
    const matches = [...online, ...friends].sort((a, b) => a.finishedAt.getTime() - b.finishedAt.getTime());
    return {
      matches: matches.length,
      wins: matches.filter(({ won }) => won).length,
      ...winStreaks({ results: matches.map(({ won }) => won) }),
      recentMatches: matches
        .slice(-RECENT_MATCHES)
        .reverse()
        .map((match) => ({ ...match, finishedAt: match.finishedAt.toISOString() })),
    };
  }
}
