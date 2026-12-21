import assert from "assert";
import { checkInDay, levelProgress } from "../src/index.js";

const now = new Date("2026-11-20T15:00:00Z");

function days(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => `2026-11-${String(from + index).padStart(2, "0")}`);
}

describe("levelProgress: nível por dias seguidos", () => {
  it("starts at level 1 without a streak", () => {
    assert.deepStrictEqual(levelProgress({ completeDays: [], now }), { level: 1, streakDays: 0 });
  });

  it("goes up one level at every 5 days in a row", () => {
    assert.deepStrictEqual(levelProgress({ completeDays: days(17, 20), now }), { level: 1, streakDays: 4 });
    assert.deepStrictEqual(levelProgress({ completeDays: days(16, 20), now }), { level: 2, streakDays: 5 });
    assert.deepStrictEqual(levelProgress({ completeDays: days(11, 20), now }), { level: 3, streakDays: 10 });
  });

  it("restarts the streak after a missed day and keeps the level", () => {
    const completeDays = [...days(1, 5), ...days(7, 10), ...days(19, 20)];

    assert.deepStrictEqual(levelProgress({ completeDays, now }), { level: 2, streakDays: 2 });
  });

  it("keeps the streak while today is still incomplete, and drops it when yesterday was missed", () => {
    assert.strictEqual(levelProgress({ completeDays: days(17, 19), now }).streakDays, 3);
    assert.strictEqual(levelProgress({ completeDays: days(16, 18), now }).streakDays, 0);
  });

  it("uses the Brasilia day, ignores the order and does not count the same day twice", () => {
    const beforeMidnight = new Date("2026-11-21T02:00:00Z");

    assert.deepStrictEqual(levelProgress({ completeDays: ["2026-11-19", "2026-11-18", "2026-11-19"], now: beforeMidnight }), { level: 1, streakDays: 2 });
  });

  it("continues the streak across months", () => {
    assert.strictEqual(levelProgress({ completeDays: ["2026-10-31", "2026-11-01"], now: new Date("2026-11-01T15:00:00Z") }).streakDays, 2);
  });
});

describe("checkInDay: posição do check-in de hoje nos 5 dias", () => {
  it("counts today after the complete days, whether or not today's match was already played", () => {
    assert.strictEqual(checkInDay({ streakDays: 0, playedToday: false }), 1);
    assert.strictEqual(checkInDay({ streakDays: 1, playedToday: true }), 1);
    assert.strictEqual(checkInDay({ streakDays: 4, playedToday: false }), 5);
    assert.strictEqual(checkInDay({ streakDays: 5, playedToday: true }), 5);
    assert.strictEqual(checkInDay({ streakDays: 5, playedToday: false }), 1);
  });
});
