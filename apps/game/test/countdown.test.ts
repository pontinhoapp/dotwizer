import assert from "assert";
import type { Room } from "@colyseus/sdk";
import { advance, flush, playerOf, setupServer } from "./support/harness.js";

const ONLINE = { table: 1, bots: false };

async function drop(client: Room) {
  client.reconnection.enabled = false;
  await client.leave(false);
  await flush();
}

describe("PontinhoRoom online table", () => {
  const { connect, createRoom, reconnect } = setupServer();

  async function sit(names: string[]) {
    const room = await createRoom(ONLINE);
    const clients = [];
    for (const name of names) {
      clients.push(await connect(room, name, ONLINE));
    }
    return { room, clients };
  }

  it("always has 4 seats, whatever the options say", async () => {
    const room = await createRoom({ ...ONLINE, seats: 3 });

    assert.strictEqual(room.state.seats, 4);
    assert.strictEqual(room.maxClients, 4);
  });

  it("counts 10 seconds with the table full before the match starts with 4", async () => {
    const { room } = await sit(["Lucas", "Ana", "Bruno", "Carla"]);
    assert.strictEqual(room.state.phase, "waiting");
    assert.strictEqual(room.state.countdownSeconds, 10);

    advance(room, 10_000);

    assert.strictEqual(room.state.phase, "playing");
    assert.strictEqual(room.state.countdownSeconds, 0);
    assert.strictEqual(room.state.players.size, 4);
  });

  it("waits with 2 seated, with no countdown", async () => {
    const { room } = await sit(["Lucas", "Ana"]);
    advance(room, 10_000);

    assert.strictEqual(room.state.phase, "waiting");
    assert.strictEqual(room.state.countdownSeconds, 0);
  });

  it("starts a 10 second countdown when the third person sits, and starts the match with 3 when it ends", async () => {
    const { room } = await sit(["Lucas", "Ana", "Bruno"]);
    assert.strictEqual(room.state.phase, "waiting");
    assert.strictEqual(room.state.countdownSeconds, 10);

    advance(room, 9_000);
    assert.strictEqual(room.state.phase, "waiting");
    advance(room, 1_000);

    assert.strictEqual(room.state.phase, "playing");
    assert.strictEqual(room.state.countdownSeconds, 0);
    assert.deepStrictEqual([...room.state.players.values()].map((player) => player.cardCount), [9, 9, 9]);
  });

  it("counts the 10 seconds again when the fourth person sits during the countdown", async () => {
    const { room } = await sit(["Lucas", "Ana", "Bruno"]);
    advance(room, 6_000);
    await connect(room, "Carla", ONLINE);
    assert.strictEqual(room.state.countdownSeconds, 10);

    advance(room, 6_000);
    assert.strictEqual(room.state.phase, "waiting");
    advance(room, 4_000);
    assert.strictEqual(room.state.phase, "playing");
  });

  it("stops the countdown when the table drops to 2, and counts 10 seconds again when it gets back to 3", async () => {
    const { room, clients } = await sit(["Lucas", "Ana", "Bruno"]);
    await clients[2].leave();
    await new Promise((resolve) => setTimeout(resolve, 100));

    assert.strictEqual(room.state.countdownSeconds, 0);
    advance(room, 10_000);
    assert.strictEqual(room.state.phase, "waiting");

    await connect(room, "Carla", ONLINE);
    assert.strictEqual(room.state.countdownSeconds, 10);
    advance(room, 10_000);
    assert.strictEqual(room.state.phase, "playing");
  });

  describe("30 second seat lock", () => {
    it("counts 30 seconds from the moment each person sits", async () => {
      const { room, clients } = await sit(["Lucas"]);
      advance(room, 12_000);
      clients.push(await connect(room, "Ana", ONLINE));

      assert.strictEqual(playerOf(room, clients[0].sessionId).lockSeconds, 18);
      assert.strictEqual(playerOf(room, clients[1].sessionId).lockSeconds, 30);
      advance(room, 18_000);
      assert.strictEqual(playerOf(room, clients[0].sessionId).lockSeconds, 0);
    });

    it("keeps the seat and the count when the person reloads the page", async () => {
      const { room, clients } = await sit(["Lucas", "Ana"]);
      const { reconnectionToken, sessionId } = clients[0];
      advance(room, 10_000);

      await drop(clients[0]);
      assert.strictEqual(room.state.players.size, 2);
      advance(room, 5_000);
      await reconnect(reconnectionToken);
      await flush();

      assert.strictEqual(playerOf(room, sessionId).connection, "connected");
      assert.strictEqual(playerOf(room, sessionId).lockSeconds, 15);
      advance(room, 30_000);
      assert.strictEqual(room.state.players.size, 2);
    });

    it("frees the seat of who closed the app only when the 30 seconds end", async () => {
      const { room, clients } = await sit(["Lucas", "Ana"]);
      await drop(clients[0]);

      advance(room, 28_000);
      await flush();
      assert.strictEqual(room.state.players.size, 2);
      advance(room, 3_000);
      await flush();

      assert.strictEqual(room.state.players.size, 1);
    });

    it("gives 10 seconds to come back to who reloads after the lock", async () => {
      const { room, clients } = await sit(["Lucas", "Ana"]);
      advance(room, 30_000);
      const { reconnectionToken, sessionId } = clients[0];

      await drop(clients[0]);
      advance(room, 8_000);
      await reconnect(reconnectionToken);
      await flush();

      assert.strictEqual(playerOf(room, sessionId).connection, "connected");
      assert.strictEqual(playerOf(room, sessionId).lockSeconds, 0);
    });

    it("starts the match with who is reloading, and lets them come back to it", async () => {
      const { room, clients } = await sit(["Lucas", "Ana", "Bruno"]);
      const { reconnectionToken, sessionId } = clients[0];
      await drop(clients[0]);

      advance(room, 10_000);
      await flush();
      assert.strictEqual(room.state.phase, "playing");
      assert.strictEqual(room.state.players.size, 3);
      await reconnect(reconnectionToken);
      await flush();

      assert.strictEqual(playerOf(room, sessionId).connection, "connected");
    });
  });
});
