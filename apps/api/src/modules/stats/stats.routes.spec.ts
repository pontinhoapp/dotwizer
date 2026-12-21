import assert from "node:assert";
import { randomUUID } from "node:crypto";
import { seedUser } from "../../../test/support/seed.ts";
import { createTestApp } from "../../../test/support/test-app.ts";
import type { TestApp } from "../../../test/support/test-app.ts";
import { testPrisma } from "../../../test/support/test-database.ts";

describe("stats routes", () => {
  let testApp: TestApp;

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

  async function getStats({ headers }: { headers: { authorization: string } }) {
    const response = await testApp.app.inject({ method: "GET", url: "/stats", headers });
    assert.strictEqual(response.statusCode, 200);
    return response.json();
  }

  async function seedOnline({ userId, day, winnerId, result = 0, winBonus = 0, lastRound = 3 }: { userId: string; day: number; winnerId?: string; result?: number; winBonus?: number; lastRound?: number }) {
    const { id } = await testPrisma.match.create({
      data: { tableId: 1, pointValue: 1, status: "FINISHED", lastRound, winnerId, finishedAt: new Date(Date.UTC(2026, 10, day, 12)), players: { create: [{ userId, startBalance: 1000, result, winBonus }] } },
    });
    return id;
  }

  async function seedFriends({ userId, day, winnerId, result = 0 }: { userId: string; day: number; winnerId?: string; result?: number }) {
    const id = randomUUID();
    await testPrisma.friendsMatch.create({
      data: { id, tableId: 2, pointValue: 5, winnerId, finishedAt: new Date(Date.UTC(2026, 10, day, 12)), players: { create: [{ userId, result }] } },
    });
    return id;
  }

  it("starts empty", async () => {
    const ana = await signInPlayer();

    assert.deepStrictEqual(await getStats(ana), { matches: 0, wins: 0, winStreak: 0, bestWinStreak: 0, recentMatches: [] });
  });

  it("adds up online and friends matches, newest first, with the win bonus in the result", async () => {
    const { userId, headers } = await signInPlayer();
    const onlineId = await seedOnline({ userId, day: 1, winnerId: userId, result: 40, winBonus: 10 });
    const friendsId = await seedFriends({ userId, day: 2, result: -30 });

    assert.deepStrictEqual(await getStats({ headers }), {
      matches: 2,
      wins: 1,
      winStreak: 0,
      bestWinStreak: 1,
      recentMatches: [
        { matchId: friendsId, mode: "friends", table: 2, finishedAt: "2026-11-02T12:00:00.000Z", won: false, result: -30 },
        { matchId: onlineId, mode: "online", table: 1, finishedAt: "2026-11-01T12:00:00.000Z", won: true, result: 50 },
      ],
    });
  });

  it("follows the win streak across online and friends matches", async () => {
    const { userId, headers } = await signInPlayer();
    await seedOnline({ userId, day: 1, winnerId: userId });
    await seedFriends({ userId, day: 2, winnerId: userId });
    await seedOnline({ userId, day: 3, winnerId: userId });
    await seedOnline({ userId, day: 4 });
    await seedFriends({ userId, day: 5, winnerId: userId });

    const { winStreak, bestWinStreak } = await getStats({ headers });

    assert.deepStrictEqual({ winStreak, bestWinStreak }, { winStreak: 1, bestWinStreak: 3 });
  });

  it("lists only the last 10 matches and counts all of them", async () => {
    const { userId, headers } = await signInPlayer();
    for (let day = 1; day <= 12; day++) {
      await seedOnline({ userId, day });
    }

    const { matches, recentMatches } = await getStats({ headers });

    assert.strictEqual(matches, 12);
    assert.strictEqual(recentMatches.length, 10);
    assert.strictEqual(recentMatches[0].finishedAt, "2026-11-12T12:00:00.000Z");
  });

  it("ignores a match in progress, one that ended before the first round and matches of other players", async () => {
    const { userId, headers } = await signInPlayer();
    await seedOnline({ userId, day: 1, lastRound: 0 });
    await testPrisma.match.create({ data: { tableId: 1, pointValue: 1, lastRound: 2, players: { create: [{ userId, startBalance: 1000 }] } } });
    await seedOnline({ userId: await seedUser(), day: 1 });

    assert.strictEqual((await getStats({ headers })).matches, 0);
  });

  it("answers 401 without a token", async () => {
    const response = await testApp.app.inject({ method: "GET", url: "/stats" });

    assert.strictEqual(response.statusCode, 401);
  });
});
