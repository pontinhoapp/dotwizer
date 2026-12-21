import type { WalletEntryType } from "../../../generated/prisma/enums.ts";
import type { DatabaseClient } from "../../../common/database/database-client.ts";

const AFTER_EVERY_DAY = "9999-12-31";

export interface NewWalletEntry {
  fromAccount: string;
  toAccount: string;
  amount: number;
  type: WalletEntryType;
  idempotencyKey: string;
  matchId?: string;
  roundNumber?: number;
  purchaseId?: string;
}

export interface WalletEntryRecord {
  id: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  type: WalletEntryType;
  matchId: string | null;
  roundNumber: number | null;
  createdAt: Date;
}

export interface StatementEntryRecord extends WalletEntryRecord {
  match: { tableId: number } | null;
}

export interface MatchEntrySum {
  type: WalletEntryType;
  fromAccount: string;
  toAccount: string;
  amount: number;
}

interface CreateEntriesInput {
  entries: NewWalletEntry[];
}

interface CreateEntryOnceInput {
  entry: NewWalletEntry;
}

interface BalancesOfInput {
  accounts: string[];
}

interface ListEntriesInput {
  account: string;
  limit: number;
  cursor?: string;
}

interface ListActiveDaysInput {
  account: string;
  before?: string;
  limit: number;
}

interface ListDaysInput {
  account: string;
  days: string[];
}

interface SumsByMatchInput {
  matchId: string;
}

export class WalletRepository {
  private readonly client: DatabaseClient;

  constructor({ client }: { client: DatabaseClient }) {
    this.client = client;
  }

  async createEntries({ entries }: CreateEntriesInput): Promise<void> {
    await this.client.walletEntry.createMany({ data: entries });
  }

  async createEntryOnce({ entry }: CreateEntryOnceInput): Promise<boolean> {
    const { count } = await this.client.walletEntry.createMany({ data: [entry], skipDuplicates: true });
    return count === 1;
  }

  async existsByKey({ idempotencyKey }: { idempotencyKey: string }): Promise<boolean> {
    const entry = await this.client.walletEntry.findUnique({ where: { idempotencyKey }, select: { id: true } });
    return entry !== null;
  }

  async balancesOf({ accounts }: BalancesOfInput): Promise<Record<string, number>> {
    const credits = await this.client.walletEntry.groupBy({
      by: ["toAccount"],
      where: { toAccount: { in: accounts } },
      _sum: { amount: true },
    });
    const debits = await this.client.walletEntry.groupBy({
      by: ["fromAccount"],
      where: { fromAccount: { in: accounts } },
      _sum: { amount: true },
    });
    const balances = Object.fromEntries(accounts.map((account) => [account, 0]));
    for (const { toAccount, _sum } of credits) {
      balances[toAccount] += _sum.amount ?? 0;
    }
    for (const { fromAccount, _sum } of debits) {
      balances[fromAccount] -= _sum.amount ?? 0;
    }
    return balances;
  }

  listEntries({ account, limit, cursor }: ListEntriesInput): Promise<WalletEntryRecord[]> {
    return this.client.walletEntry.findMany({
      where: { OR: [{ fromAccount: account }, { toAccount: account }] },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      select: {
        id: true,
        fromAccount: true,
        toAccount: true,
        amount: true,
        type: true,
        matchId: true,
        roundNumber: true,
        createdAt: true,
      },
    });
  }

  async listActiveDays({ account, before = AFTER_EVERY_DAY, limit }: ListActiveDaysInput): Promise<string[]> {
    const rows = await this.client.$queryRaw<{ day: string }[]>`
      SELECT day
      FROM (
        SELECT DISTINCT to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS day
        FROM wallet_entries
        WHERE from_account = ${account} OR to_account = ${account}
      ) active
      WHERE day < ${before}
      ORDER BY day DESC
      LIMIT ${limit}
    `;
    return rows.map(({ day }) => day);
  }

  async listByDays({ account, days }: ListDaysInput): Promise<StatementEntryRecord[]> {
    const rows = await this.client.$queryRaw<{ id: string }[]>`
      SELECT id FROM wallet_entries
      WHERE (from_account = ${account} OR to_account = ${account})
        AND to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') = ANY(${days})
    `;
    return this.client.walletEntry.findMany({
      where: { id: { in: rows.map(({ id }) => id) } },
      orderBy: [{ createdAt: "asc" }, { roundNumber: "asc" }, { id: "asc" }],
      select: {
        id: true,
        fromAccount: true,
        toAccount: true,
        amount: true,
        type: true,
        matchId: true,
        roundNumber: true,
        createdAt: true,
        match: { select: { tableId: true } },
      },
    });
  }

  async sumsByMatch({ matchId }: SumsByMatchInput): Promise<MatchEntrySum[]> {
    const rows = await this.client.walletEntry.groupBy({
      by: ["type", "fromAccount", "toAccount"],
      where: { matchId },
      _sum: { amount: true },
    });
    return rows.map(({ type, fromAccount, toAccount, _sum }) => ({
      type,
      fromAccount,
      toAccount,
      amount: _sum.amount ?? 0,
    }));
  }
}
