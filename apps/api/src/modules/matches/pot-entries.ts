import { potAccount, userAccount } from "../wallet/accounts.ts";
import type { MatchEntrySum, NewWalletEntry } from "../wallet/repository/wallet.repository.ts";

interface AnteEntriesInput {
  matchId: string;
  userIds: string[];
  amount: number;
}

interface PotEntriesInput {
  matchId: string;
  userIds: string[];
  winnerId: string | null;
  sums: MatchEntrySum[];
}

export function anteEntries({ matchId, userIds, amount }: AnteEntriesInput): NewWalletEntry[] {
  return userIds.map((userId) => ({
    fromAccount: userAccount({ userId }),
    toAccount: potAccount({ matchId }),
    amount,
    type: "ANTE",
    idempotencyKey: `match:${matchId}:ante:${userId}`,
    matchId,
  }));
}

function antesPaid({ userIds, sums }: Pick<PotEntriesInput, "userIds" | "sums">) {
  return userIds
    .map((userId) => {
      const paid = sums.find(({ type, fromAccount }) => type === "ANTE" && fromAccount === userAccount({ userId }));
      return { userId, amount: paid?.amount ?? 0 };
    })
    .filter(({ amount }) => amount > 0);
}

export function potEntries({ matchId, userIds, winnerId, sums }: PotEntriesInput): NewWalletEntry[] {
  const antes = antesPaid({ userIds, sums });
  if (antes.length === 0) {
    return [];
  }
  const pot = { fromAccount: potAccount({ matchId }), matchId };
  if (winnerId) {
    const amount = antes.reduce((total, ante) => total + ante.amount, 0);
    return [{ ...pot, toAccount: userAccount({ userId: winnerId }), amount, type: "POT", idempotencyKey: `match:${matchId}:pot` }];
  }
  return antes.map(({ userId, amount }) => ({
    ...pot,
    toAccount: userAccount({ userId }),
    amount,
    type: "ANTE",
    idempotencyKey: `match:${matchId}:ante-refund:${userId}`,
  }));
}
