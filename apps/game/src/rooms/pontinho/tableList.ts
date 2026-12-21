import { matchMaker } from "colyseus";
import { CHIP_TABLES } from "@pontinho/rules";
import { ROOM_NAME, type SeatedPlayer, type TablesResponse } from "@pontinho/protocol";
import type { GameApi } from "../../gameApi/GameApi.js";
import { entryLimit } from "./entryLimit.js";
import { playerRoute } from "./playerRoute.js";

async function listTables(): Promise<TablesResponse> {
  const rooms = await matchMaker.query({ name: ROOM_NAME, locked: false, private: false, bots: false });
  return {
    tables: CHIP_TABLES.map(({ id }) => ({
      table: id,
      players: (rooms.find((room) => room.metadata?.table === id)?.metadata?.players as SeatedPlayer[] | undefined) ?? [],
    })),
  };
}

export function tableList(gameApi: GameApi) {
  return playerRoute({ gameApi, limit: entryLimit, answer: listTables });
}
