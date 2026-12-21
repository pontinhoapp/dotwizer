import assert from "node:assert";
import { seedUser } from "../../../test/support/seed.ts";
import { createTestApp } from "../../../test/support/test-app.ts";
import type { TestApp } from "../../../test/support/test-app.ts";
import { testPrisma } from "../../../test/support/test-database.ts";
import type { WalletEntryType } from "../../generated/prisma/enums.ts";
import { HOUSE_ACCOUNT, userAccount } from "./accounts.ts";

interface SeedEntryInput {
  amount: number;
  at: string;
  type: WalletEntryType;
  matchId?: string;
  roundNumber?: number;
}

describe("wallet statement", () => {
  let testApp: TestApp;
  let entries = 0;

  before(async () => {
    testApp = await createTestApp();
  });
  after(async () => testApp.app.close());
  beforeEach(async () => testApp.reset());

  async function signInPlayer() {
    const player = await testApp.signIn();
    await testPrisma.user.create({ data: { id: player.userId, email: player.email } });
    return player;
  }

  async function seedEntry(userId: string, { amount, at, ...entry }: SeedEntryInput) {
    const account = userAccount({ userId });
    entries += 1;
    await testPrisma.walletEntry.create({
      data: {
        ...entry,
        amount: Math.abs(amount),
        fromAccount: amount > 0 ? HOUSE_ACCOUNT : account,
        toAccount: amount > 0 ? account : HOUSE_ACCOUNT,
        idempotencyKey: `statement:${entries}`,
        createdAt: new Date(at),
      },
    });
  }

  async function seedMatch(userId: string, tableId = 1) {
    const { id } = await testPrisma.match.create({ data: { tableId, pointValue: 1, players: { create: [{ userId, startBalance: 1000 }] } } });
    return id;
  }

  async function getStatement({ headers }: { headers: { authorization: string } }, before?: string) {
    const response = await testApp.app.inject({ method: "GET", url: `/wallet/statement${before ? `?before=${before}` : ""}`, headers });
    assert.strictEqual(response.statusCode, 200);
    return response.json();
  }

  it("starts empty", async () => {
    assert.deepStrictEqual(await getStatement(await signInPlayer()), { days: [], nextBefore: null });
  });

  it("groups a match by round, with the win bonus apart, and adds up the day", async () => {
    const player = await signInPlayer();
    const { userId } = player;
    const matchId = await seedMatch(userId, 2);
    await seedEntry(userId, { amount: 100, at: "2026-11-20T12:00:00Z", type: "DAILY_BONUS" });
    await seedEntry(userId, { amount: 1000, at: "2026-11-20T12:30:00Z", type: "PURCHASE" });
    await seedEntry(userId, { amount: -100, at: "2026-11-20T12:59:00Z", type: "ANTE", matchId });
    await seedEntry(userId, { amount: -30, at: "2026-11-20T13:00:00Z", type: "ROUND_PAYMENT", matchId, roundNumber: 1 });
    await seedEntry(userId, { amount: 40, at: "2026-11-20T13:05:00Z", type: "ROUND_PAYMENT", matchId, roundNumber: 2 });
    await seedEntry(userId, { amount: 25, at: "2026-11-20T13:05:00Z", type: "ROUND_PAYMENT", matchId, roundNumber: 2 });
    await seedEntry(userId, { amount: -5, at: "2026-11-20T13:05:00Z", type: "DEFICIT_OFFSET", matchId, roundNumber: 2 });
    await seedEntry(userId, { amount: 50, at: "2026-11-20T13:06:00Z", type: "WIN_BONUS", matchId });
    await seedEntry(userId, { amount: 300, at: "2026-11-20T13:06:00Z", type: "POT", matchId });

    const { days } = await getStatement(player);

    assert.deepStrictEqual(days, [
      {
        day: "2026-11-20",
        amount: 1380,
        items: [
          {
            kind: "match",
            amount: 280,
            createdAt: "2026-11-20T12:59:00.000Z",
            matchId,
            number: 1,
            table: 2,
            rounds: [
              { number: 1, amount: -30 },
              { number: 2, amount: 60 },
            ],
            ante: -100,
            pot: 300,
            winBonus: 50,
          },
          { kind: "purchase", amount: 1000, createdAt: "2026-11-20T12:30:00.000Z" },
          { kind: "dailyBonus", amount: 100, createdAt: "2026-11-20T12:00:00.000Z" },
        ],
      },
    ]);
  });

  it("numbers the matches from 1 on each Brasilia day, newest first", async () => {
    const player = await signInPlayer();
    const { userId } = player;
    const [first, second, third] = [await seedMatch(userId), await seedMatch(userId), await seedMatch(userId)];
    await seedEntry(userId, { amount: -10, at: "2026-11-20T13:00:00Z", type: "ROUND_PAYMENT", matchId: first, roundNumber: 1 });
    await seedEntry(userId, { amount: -10, at: "2026-11-21T02:00:00Z", type: "ROUND_PAYMENT", matchId: second, roundNumber: 1 });
    await seedEntry(userId, { amount: -10, at: "2026-11-21T04:00:00Z", type: "ROUND_PAYMENT", matchId: third, roundNumber: 1 });

    const { days } = await getStatement(player);

    const summary = days.map(({ day, items }: { day: string; items: { matchId: string; number: number }[] }) => [day, items.map((item) => [item.matchId, item.number])]);
    assert.deepStrictEqual(summary, [
      ["2026-11-21", [[third, 1]]],
      ["2026-11-20", [[second, 2], [first, 1]]],
    ]);
  });

  it("pages 7 days at a time, without repeating or skipping days", async () => {
    const player = await signInPlayer();
    for (let day = 1; day <= 9; day++) {
      await seedEntry(player.userId, { amount: 100, at: `2026-11-0${day}T12:00:00Z`, type: "DAILY_BONUS" });
    }

    const first = await getStatement(player);
    const second = await getStatement(player, first.nextBefore);

    assert.strictEqual(first.days.length, 7);
    assert.strictEqual(first.nextBefore, "2026-11-03");
    assert.deepStrictEqual(second.days.map(({ day }: { day: string }) => day), ["2026-11-02", "2026-11-01"]);
    assert.strictEqual(second.nextBefore, null);
  });

  it("shows only the entries of the own account", async () => {
    const player = await signInPlayer();
    await seedEntry(await seedUser(), { amount: 100, at: "2026-11-20T12:00:00Z", type: "DAILY_BONUS" });

    assert.deepStrictEqual((await getStatement(player)).days, []);
  });

  it("refuses an invalid day and a request without a token", async () => {
    const { headers } = await signInPlayer();

    const invalid = await testApp.app.inject({ method: "GET", url: "/wallet/statement?before=ontem", headers });
    const anonymous = await testApp.app.inject({ method: "GET", url: "/wallet/statement" });

    assert.deepStrictEqual([invalid.statusCode, anonymous.statusCode], [400, 401]);
  });
});
