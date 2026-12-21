export const CLIENT_IP_HEADER = "cf-connecting-ip";

const WINDOW_MS = 60_000;
const MAX_ENTRIES_PER_WINDOW = 30;

function createEntryLimit() {
  const entriesByIp = new Map<string, number>();
  const limit = {
    allow(ip: string) {
      const entries = (entriesByIp.get(ip) ?? 0) + 1;
      entriesByIp.set(ip, entries);
      return entries <= MAX_ENTRIES_PER_WINDOW;
    },

    reset() {
      entriesByIp.clear();
    },
  };
  setInterval(limit.reset, WINDOW_MS).unref();
  return limit;
}

export type EntryLimit = ReturnType<typeof createEntryLimit>;

export const entryLimit = createEntryLimit();
export const seatLimit = createEntryLimit();
