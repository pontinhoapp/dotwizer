import { brasiliaDay, levelProgress } from "@pontinho/rules";
import type { ProgressResponse, RankingResponse } from "@pontinho/api-contract";
import type { AvatarStorage } from "../profile/avatar-storage/avatar-storage.ts";
import type { ProgressRepository } from "./repository/progress.repository.ts";

interface ProgressServiceInput {
  progressRepository: ProgressRepository;
  avatarStorage: AvatarStorage;
  now: () => Date;
}

interface UserInput {
  userId: string;
}

const RANKING_SIZE = 50;
const OUT_OF_RANKING = { points: 0, position: null, players: 0 };

export class ProgressService {
  private readonly progressRepository: ProgressRepository;
  private readonly avatarStorage: AvatarStorage;
  private readonly now: () => Date;

  constructor({ progressRepository, avatarStorage, now }: ProgressServiceInput) {
    this.progressRepository = progressRepository;
    this.avatarStorage = avatarStorage;
    this.now = now;
  }

  async get({ userId }: UserInput): Promise<ProgressResponse> {
    const now = this.now();
    const [ranking, playedDays, claimedDays] = await Promise.all([
      this.progressRepository.findRanking({ userId }),
      this.progressRepository.listPlayedDays({ userId }),
      this.progressRepository.listClaimedDays({ userId }),
    ]);
    const completeDays = playedDays.filter((day) => claimedDays.includes(day));
    return {
      ...(ranking ?? OUT_OF_RANKING),
      ...levelProgress({ completeDays, now }),
      playedToday: playedDays.includes(brasiliaDay(now)),
    };
  }

  async getRanking({ userId }: UserInput): Promise<RankingResponse> {
    const players = await this.progressRepository.listTop({ userId, limit: RANKING_SIZE });
    return {
      players: players.map(({ userId: playerId, photoPath, ...player }) => ({
        ...player,
        photoUrl: photoPath ? this.avatarStorage.publicUrl({ path: photoPath }) : null,
        isMe: playerId === userId,
      })),
    };
  }
}
