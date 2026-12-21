import { getRandomBytes } from "expo-crypto";

const UUID_GROUPS = /^(.{8})(.{4})(.{4})(.{4})(.{12})$/;

export function newIdempotencyKey() {
  const bytes = getRandomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(UUID_GROUPS, "$1-$2-$3-$4-$5");
}
