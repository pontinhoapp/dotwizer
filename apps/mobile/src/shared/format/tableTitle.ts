import { CHIP_TABLES } from "@pontinho/rules";
import lobby from "@/messages/lobby.json";
import { formatChips } from "./numbers";

export function tableTitle(tableId: number) {
  const table = CHIP_TABLES.find(({ id }) => id === tableId);
  if (!table) {
    return lobby.trainingHint;
  }
  return lobby.tablePoints.replace("{value}", formatChips(table.minimumBalance));
}
