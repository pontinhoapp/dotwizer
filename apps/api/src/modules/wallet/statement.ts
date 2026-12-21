import type { StatementDay, StatementItem } from "@pontinho/api-contract";
import { brasiliaDay } from "@pontinho/rules";
import type { StatementEntryRecord } from "./repository/wallet.repository.ts";

type MatchItem = Extract<StatementItem, { kind: "match" }>;

interface SignedEntry extends StatementEntryRecord {
  signed: number;
}

interface BuildStatementInput {
  entries: StatementEntryRecord[];
  account: string;
}

function sum({ entries }: { entries: SignedEntry[] }): number {
  return entries.reduce((total, { signed }) => total + signed, 0);
}

function groupBy<Key>({ entries, keyOf }: { entries: SignedEntry[]; keyOf: (entry: SignedEntry) => Key }): Map<Key, SignedEntry[]> {
  const groups = new Map<Key, SignedEntry[]>();
  for (const entry of entries) {
    const key = keyOf(entry);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return groups;
}

function toMatchItem({ matchId, number, entries }: { matchId: string; number: number; entries: SignedEntry[] }): MatchItem {
  const totalOf = (wanted: string) => sum({ entries: entries.filter(({ type }) => type === wanted) });
  const played = entries.filter(({ roundNumber }) => roundNumber !== null);
  const rounds = [...groupBy({ entries: played, keyOf: ({ roundNumber }) => roundNumber ?? 0 })];
  return {
    kind: "match",
    amount: sum({ entries }),
    createdAt: entries[0].createdAt.toISOString(),
    matchId,
    number,
    table: entries[0].match?.tableId ?? 0,
    rounds: rounds.map(([round, group]) => ({ number: round, amount: sum({ entries: group }) })),
    ante: totalOf("ANTE"),
    pot: totalOf("POT"),
    winBonus: totalOf("WIN_BONUS"),
  };
}

function toDay({ day, entries }: { day: string; entries: SignedEntry[] }): StatementDay {
  const single = entries.filter(({ matchId }) => matchId === null);
  const matches = groupBy({ entries: entries.filter(({ matchId }) => matchId !== null), keyOf: ({ matchId }) => matchId ?? "" });
  const items: StatementItem[] = [
    ...single.map((entry) => ({
      kind: entry.type === "DAILY_BONUS" ? ("dailyBonus" as const) : ("purchase" as const),
      amount: entry.signed,
      createdAt: entry.createdAt.toISOString(),
    })),
    ...[...matches].map(([matchId, group], index) => toMatchItem({ matchId, number: index + 1, entries: group })),
  ];
  return { day, amount: sum({ entries }), items: items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) };
}

export function buildStatement({ entries, account }: BuildStatementInput): StatementDay[] {
  const signed = entries.map((entry) => ({ ...entry, signed: entry.toAccount === account ? entry.amount : -entry.amount }));
  const days = groupBy({ entries: signed, keyOf: ({ createdAt }) => brasiliaDay(createdAt) });
  return [...days].map(([day, group]) => toDay({ day, entries: group })).sort((a, b) => b.day.localeCompare(a.day));
}
