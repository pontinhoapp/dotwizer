import { matchMaker } from "colyseus";
import type { ActiveSeat, SeatResponse } from "@pontinho/protocol";
import type { GameApi } from "../../gameApi/GameApi.js";
import { seatLimit } from "./entryLimit.js";
import { openMatches } from "./openMatches.js";
import { playerRoute } from "./playerRoute.js";

async function findSeat(userId: string): Promise<SeatResponse> {
  const roomId = await openMatches.activeRoomOf(userId);
  if (!roomId || (await matchMaker.query({ roomId })).length === 0) {
    return { seat: null };
  }
  const seat: ActiveSeat | undefined = await matchMaker.remoteRoomCall(roomId, "seatOf", [userId]);
  return { seat: seat ?? null };
}

export function activeSeat(gameApi: GameApi) {
  return playerRoute({ gameApi, limit: seatLimit, answer: findSeat });
}
