import { brasiliaDay } from "./chips.ts";

export const ACTIVITY_POINTS = { dailyBonus: 10, match: 20, win: 30 };
export const LEVEL_STREAK_DAYS = 5;

const DAY_MS = 24 * 60 * 60 * 1000;

function dayNumber(day: string) {
  return Date.parse(day) / DAY_MS;
}

export function levelProgress({ completeDays, now }: { completeDays: string[]; now: Date }) {
  const days = [...new Set(completeDays)].map(dayNumber).sort((a, b) => a - b);
  let level = 1;
  let streak = 0;
  for (const [index, day] of days.entries()) {
    streak = day - 1 === days[index - 1] ? streak + 1 : 1;
    if (streak % LEVEL_STREAK_DAYS === 0) {
      level += 1;
    }
  }
  const lastDay = days.at(-1);
  const alive = lastDay !== undefined && dayNumber(brasiliaDay(now)) - lastDay <= 1;
  return { level, streakDays: alive ? streak : 0 };
}

export function checkInDay({ streakDays, playedToday }: { streakDays: number; playedToday: boolean }) {
  const daysBeforeToday = playedToday ? Math.max(0, streakDays - 1) : streakDays;
  return (daysBeforeToday % LEVEL_STREAK_DAYS) + 1;
}
