import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { MAX_PLAYERS, type CreateOptions, type TableListing } from "@pontinho/protocol";
import { CHIP_TABLES, tableAnte } from "@pontinho/rules";
import { formatChips } from "@/shared/format/numbers";
import { tableTitle } from "@/shared/format/tableTitle";
import type { CardStyleName } from "@/shared/cards/Card";
import { useCardStyle } from "@/shared/cards/useCardStyle";
import { Button } from "@/shared/ui/Button";
import { ErrorLine } from "@/shared/ui/Notice";
import { Sheet } from "@/shared/ui/Sheet";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import lobby from "@/messages/lobby.json";
import { SeatStatus } from "./SeatStatus";
import { TableList } from "./TableList";
import { TABLES_QUERY_KEY, useTables } from "./useTables";

export type LobbyChoice = CreateOptions & { cardStyle: CardStyleName };

type Seat = { tableId: number; players: TableListing["players"]; lockSeconds: number; countdownSeconds: number };

type Props = { balance: number; connecting: boolean; error: string; seat?: Seat; onConfirm: (choice: LobbyChoice) => void; onLeave: () => void };

export function PreRoom({ balance, connecting, error, seat, onConfirm, onLeave }: Props) {
  const [chosenTableId, setChosenTableId] = useState<number>();
  const [confirmingTableId, setConfirmingTableId] = useState<number>();
  const { cardStyle } = useCardStyle();
  const confirmingTable = CHIP_TABLES.find(({ id }) => id === confirmingTableId);
  const tables = useTables({ paused: seat !== undefined });
  const queryClient = useQueryClient();

  function leaveTable() {
    onLeave();
    queryClient.invalidateQueries({ queryKey: TABLES_QUERY_KEY });
  }

  function enter() {
    if (confirmingTableId === undefined) {
      return;
    }
    setChosenTableId(confirmingTableId);
    setConfirmingTableId(undefined);
    onConfirm({ bots: false, table: confirmingTableId, cardStyle });
  }

  return (
    <>
      <View style={styles.group}>
        <Text style={styles.label}>{lobby.tablesWithSeats.replace("{seats}", String(MAX_PLAYERS))}</Text>
        <Text style={styles.hint}>{lobby.tapToSit}</Text>
        <ErrorLine text={tables.error} />
        <TableList
          tables={CHIP_TABLES}
          listings={tables.tables}
          balance={balance}
          seatingId={connecting ? chosenTableId : undefined}
          seated={seat && { ...seat, status: <SeatStatus lockSeconds={seat.lockSeconds} countdownSeconds={seat.countdownSeconds} onLeave={leaveTable} /> }}
          disabled={connecting || seat !== undefined}
          onSit={setConfirmingTableId}
        />
      </View>
      <ErrorLine text={error} />
      <Sheet visible={confirmingTableId !== undefined} onClose={() => setConfirmingTableId(undefined)}>
        <Text accessibilityRole="header" style={styles.sheetTitle}>
          {lobby.enterTitle.replace("{table}", tableTitle(confirmingTableId ?? 0))}
        </Text>
        <Text style={styles.sheetMessage}>{lobby.enterMessage.replace("{ante}", confirmingTable ? formatChips(tableAnte(confirmingTable)) : "")}</Text>
        <Button title={lobby.enter} onPress={enter} />
        <Button title={lobby.cancel} onPress={() => setConfirmingTableId(undefined)} variant="secondary" />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { color: colors.muted, fontSize: 13, fontFamily: fonts.semibold },
  hint: { color: colors.muted, fontSize: 13, fontFamily: fonts.medium },
  sheetTitle: { color: colors.text, fontSize: 19, fontFamily: fonts.display },
  sheetMessage: { color: colors.textSoft, fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
});
