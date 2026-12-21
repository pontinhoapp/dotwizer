import { useRoomState } from "@colyseus/react";
import { hasChips } from "./state";
import { useMatch } from "./MatchProvider";

export type SeatedTable = {
  tableId: number;
  players: { nickname: string; photoUrl: string }[];
  lockSeconds: number;
  countdownSeconds: number;
};

export function useSeat() {
  const { room } = useMatch();
  const state = useRoomState(room);

  if (!room || !state?.order) {
    return { inMatch: false, seat: undefined };
  }
  if (state.phase !== "waiting" || state.friends || !hasChips(state)) {
    return { inMatch: true, seat: undefined };
  }
  const seat: SeatedTable = {
    tableId: state.table,
    players: state.order.map((sessionId) => ({ nickname: state.players[sessionId]?.name ?? "", photoUrl: state.players[sessionId]?.photoUrl ?? "" })),
    lockSeconds: state.players[room.sessionId]?.lockSeconds ?? 0,
    countdownSeconds: state.countdownSeconds,
  };
  return { inMatch: false, seat };
}
