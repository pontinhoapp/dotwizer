import assert from "node:assert";
import { randomUUID } from "node:crypto";
import { createTestApp } from "../../../test/support/test-app.ts";
import type { TestApp } from "../../../test/support/test-app.ts";
import { testPrisma } from "../../../test/support/test-database.ts";

describe("progress routes", () => {
  let testApp: TestApp;
  let players = 0;

  before(async () => {
    testApp = await createTestApp();
  });
  after(async () => testApp.app.close());
  beforeEach(async () => {
    await testApp.reset();
    testApp.clock.now = new Date("2026-11-20T15:00:00Z");
  });

  async function signInPlayer({ active = true, complete = true } = {}) {
    const player = await testApp.signIn();
    players += 1;
    const registration = { fullName: "Ana Souza", cpf: String(players).padStart(11, "0"), birthDate: new Date("2000-01-01"), nickname: "Ana" };
    await testPrisma.user.create({ data: { id: player.userId, email: player.email, active, ...(complete && registration) } });
    return player;
  }

  async function getProgress({ headers }: { headers: { authorization: string } }) {
    const response = await testApp.app.inject({ method: "GET", url: "/progress", headers });
    assert.strictEqual(response.statusCode, 200);
    return response.json();
  }

  async function claimAt({ headers, at }: { headers: { authorization: string }; at: string }) {
    const { now } = testApp.clock;
    testApp.clock.now = new Date(at);
    const response = await testApp.app.inject({ method: "POST", url: "/wallet/daily-bonus", headers });
    testApp.clock.now = now;
    assert.strictEqual(response.statusCode, 200);
  }

  async function seedMatch({ userIds, winnerId, at, lastRound = 3 }: { userIds: string[]; winnerId?: string; at: string; lastRound?: number }) {
    await testPrisma.match.create({
      data: {
        tableId: 1,
        pointValue: 1,
        status: "FINISHED",
        lastRound,
        winnerId,
        finishedAt: new Date(at),
        players: { create: userIds.map((userId) => ({ userId, startBalance: 1000 })) },
      },
    });
  }

  async function seedFriendsMatch({ userIds, winnerId, at }: { userIds: string[]; winnerId?: string; at: string }) {
    await testPrisma.friendsMatch.create({
      data: { id: randomUUID(), tableId: 1, pointValue: 1, winnerId, finishedAt: new Date(at), players: { create: userIds.map((userId) => ({ userId, result: 0 })) } },
    });
  }

  it("starts at level 1, without points, in the ranking", async () => {
    const ana = await signInPlayer();

    assert.deepStrictEqual(await getProgress(ana), { points: 0, level: 1, streakDays: 0, playedToday: false, position: 1, players: 1 });
  });

  it("gives 10 points for the bonus, 20 for a match and 30 more for a win, online or with friends", async () => {
    const ana = await signInPlayer();
    const bia = await signInPlayer();
    const userIds = [ana.userId, bia.userId];
    await claimAt({ headers: ana.headers, at: "2026-11-20T12:00:00Z" });
    await seedMatch({ userIds, winnerId: ana.userId, at: "2026-11-20T13:00:00Z" });
    await seedFriendsMatch({ userIds, winnerId: bia.userId, at: "2026-11-19T13:00:00Z" });

    const first = await getProgress(ana);
    const second = await getProgress(bia);

    assert.deepStrictEqual([first.points, first.position, first.players], [80, 1, 2]);
    assert.deepStrictEqual([second.points, second.position, second.players], [70, 2, 2]);
  });

  it("shares the position on a tie and leaves out inactive and incomplete accounts", async () => {
    const ana = await signInPlayer();
    const bia = await signInPlayer();
    const caio = await signInPlayer();
    const inactive = await signInPlayer({ active: false });
    const incomplete = await signInPlayer({ complete: false });
    await seedMatch({ userIds: [ana.userId, bia.userId, inactive.userId, incomplete.userId], winnerId: inactive.userId, at: "2026-11-20T13:00:00Z" });

    const positions = [await getProgress(ana), await getProgress(bia), await getProgress(caio)].map(({ position, players: total }) => [position, total]);

    assert.deepStrictEqual(positions, [[1, 3], [1, 3], [3, 3]]);
    assert.strictEqual((await getProgress(incomplete)).position, null);
  });

  it("goes up a level after 5 days in a row with the bonus and a match", async () => {
    const ana = await signInPlayer();
    for (const day of [16, 17, 18, 19, 20]) {
      await claimAt({ headers: ana.headers, at: `2026-11-${day}T12:00:00Z` });
      await seedMatch({ userIds: [ana.userId], at: `2026-11-${day}T13:00:00Z` });
    }

    const { level, streakDays, playedToday } = await getProgress(ana);

    assert.deepStrictEqual({ level, streakDays, playedToday }, { level: 2, streakDays: 5, playedToday: true });
  });

  it("does not complete the day with only the bonus or only the match", async () => {
    const ana = await signInPlayer();
    await claimAt({ headers: ana.headers, at: "2026-11-20T12:00:00Z" });
    await seedMatch({ userIds: [ana.userId], at: "2026-11-19T13:00:00Z" });

    assert.strictEqual((await getProgress(ana)).streakDays, 0);
  });

  it("counts the match on the Brasilia day it ended, not the UTC day", async () => {
    const ana = await signInPlayer();
    await claimAt({ headers: ana.headers, at: "2026-11-20T12:00:00Z" });
    await seedMatch({ userIds: [ana.userId], at: "2026-11-21T02:00:00Z" });

    const { streakDays, playedToday } = await getProgress(ana);

    assert.deepStrictEqual({ streakDays, playedToday }, { streakDays: 1, playedToday: true });
  });

  it("ignores a match in progress and one that ended before the first round", async () => {
    const ana = await signInPlayer();
    await seedMatch({ userIds: [ana.userId], at: "2026-11-20T13:00:00Z", lastRound: 0 });
    await testPrisma.match.create({ data: { tableId: 1, pointValue: 1, lastRound: 2, players: { create: [{ userId: ana.userId, startBalance: 1000 }] } } });

    const { points, playedToday } = await getProgress(ana);

    assert.deepStrictEqual({ points, playedToday }, { points: 0, playedToday: false });
  });

  describe("ranking", () => {
    async function getRanking({ headers }: { headers: { authorization: string } }) {
      const response = await testApp.app.inject({ method: "GET", url: "/progress/ranking", headers });
      assert.strictEqual(response.statusCode, 200);
      return response.json().players;
    }

    it("lists the players by points with only the nickname, the photo and the points, and marks the own account", async () => {
      const ana = await signInPlayer();
      const bia = await signInPlayer();
      await signInPlayer({ active: false });
      await testPrisma.user.update({ where: { id: bia.userId }, data: { nickname: "Bia", photoPath: "bia.png" } });
      await seedMatch({ userIds: [bia.userId], winnerId: bia.userId, at: "2026-11-20T13:00:00Z" });

      assert.deepStrictEqual(await getRanking(ana), [
        { position: 1, nickname: "Bia", photoUrl: "https://storage.example.com/public/bia.png", points: 50, isMe: false },
        { position: 2, nickname: "Ana", photoUrl: null, points: 0, isMe: true },
      ]);
    });

    it("lists the first 50 and adds the own account at the end when it comes after them", async () => {
      const others = await Promise.all(Array.from({ length: 51 }, () => signInPlayer()));
      const ana = await signInPlayer();
      await seedMatch({ userIds: others.map(({ userId }) => userId), at: "2026-11-20T13:00:00Z" });

      const ranking = await getRanking(ana);

      assert.strictEqual(ranking.length, 51);
      assert.deepStrictEqual([ranking[50].position, ranking[50].isMe], [52, true]);
    });
  });

  it("answers 401 without a token", async () => {
    const response = await testApp.app.inject({ method: "GET", url: "/progress" });

    assert.strictEqual(response.statusCode, 401);
  });
});
