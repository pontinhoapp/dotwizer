import assert from "assert";
import type { Room } from "@colyseus/sdk";
import { advance, flush, playerOf, setupServer } from "./support/harness.js";

const TABLE_ONE = { table: 1, bots: false };
const FRIENDS = { friends: true, lifeJoker: false, table: 1 };

async function drop(client: Room) {
  client.reconnection.enabled = false;
  await client.leave(false);
  await flush();
}

describe("active seat", () => {
  const { api, connect, createRoom, getSeat, reconnect, startMatchWith } = setupServer();

  async function seatOf(name: string) {
    return (await getSeat(`token-${name}`)).data.seat;
  }

  it("has no seat for who is not in a room", async () => {
    api.addAccount("Lucas");

    assert.strictEqual(await seatOf("Lucas"), null);
  });

  it("brings back to the match who dropped, even with an old token on the device", async () => {
    const { room, others } = await startMatchWith(["Lucas", "Ana", "Bruno"]);
    const [player] = others;
    const { name } = playerOf(room, player.sessionId);
    const oldToken = player.reconnectionToken;
    await drop(player);
    const again = await reconnect(oldToken);
    await flush();
    await drop(again);

    await assert.rejects(reconnect(oldToken));
    const seat = await seatOf(name);
    assert.deepStrictEqual([seat.connected, seat.left], [false, false]);
    const back = await reconnect(seat.reconnectionToken);
    await flush();

    assert.strictEqual(back.sessionId, player.sessionId);
    assert.strictEqual(playerOf(room, player.sessionId).connection, "connected");
  });

  it("lets another device take over a seat still connected", async () => {
    const { room, others } = await startMatchWith(["Lucas", "Ana", "Bruno"]);
    const [player] = others;
    const { name } = playerOf(room, player.sessionId);
    player.reconnection.enabled = false;

    const seat = await seatOf(name);
    assert.strictEqual(seat.connected, true);
    const back = await reconnect(seat.reconnectionToken);
    await flush();

    assert.strictEqual(back.sessionId, player.sessionId);
    assert.strictEqual(playerOf(room, player.sessionId).connection, "connected");
    assert.strictEqual(room.clients.length, 3);
  });

  it("keeps the way back of who left the match, marked as left", async () => {
    const { room, others } = await startMatchWith(["Lucas", "Ana", "Bruno"]);
    const { name } = playerOf(room, others[0].sessionId);
    await others[0].leave();
    await flush();

    const seat = await seatOf(name);

    assert.deepStrictEqual([seat.connected, seat.left], [false, true]);
  });

  it("has no seat for who was eliminated", async () => {
    const { room, others } = await startMatchWith(["Lucas", "Ana", "Bruno"]);
    const { name } = playerOf(room, others[0].sessionId);
    playerOf(room, others[0].sessionId).eliminated = true;

    assert.strictEqual(await seatOf(name), null);
  });

  it("finds the seat of who dropped while waiting, and forgets it after the person leaves", async () => {
    const room = await createRoom(TABLE_ONE);
    const client = await connect(room, "Lucas", TABLE_ONE);
    await connect(room, "Ana", TABLE_ONE);
    await drop(client);

    const seat = await seatOf("Lucas");
    const back = await reconnect(seat.reconnectionToken);
    await flush();
    assert.strictEqual(playerOf(room, back.sessionId).connection, "connected");

    await back.leave();
    await flush();
    assert.strictEqual(await seatOf("Lucas"), null);
  });

  it("holds the seat for 10 seconds in a friends room that has not started", async () => {
    const room = await createRoom(FRIENDS);
    const client = await connect(room, "Lucas", { code: room.roomId });
    await connect(room, "Ana", { code: room.roomId });
    await drop(client);

    assert.strictEqual((await seatOf("Lucas")).connected, false);
    advance(room, 10_000);
    await flush();

    assert.strictEqual(room.state.players.size, 1);
    assert.strictEqual(await seatOf("Lucas"), null);
  });

  it("asks for a valid token", async () => {
    const refused = await getSeat().catch((error: { statusCode: number }) => error);

    assert.strictEqual(refused.statusCode, 401);
  });
});
