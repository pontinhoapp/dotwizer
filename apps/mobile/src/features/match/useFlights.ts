import { useCallback, useRef, useState, type RefObject } from "react";
import { useWindowDimensions, type HostInstance } from "react-native";
import type { Room } from "@colyseus/sdk";
import type { MoveEvent, PontinhoState } from "@pontinho/protocol";
import { measureRect, type Rect, type TableAreas } from "./areas";
import { TABLE_CARD_WIDTH, type Flight, type Landing } from "./FlightLayer";
import { handCardWidth, lastCardTilt } from "./Hand";
import { MELD_CARD_WIDTH } from "./Melds";
import { useServerMessage } from "./messaging";
import { toCardView } from "./state";

const FLIGHT_STAGGER_MS = 90;
const OPPONENT_CARD_WIDTH = 26;
const TARGET_POLL_MS = 16;
const TARGET_WAIT_MS = 400;
const FLIGHT_LIMIT_MS = 3000;
const STOCK_TILT = 90;

function measureOr(view: HostInstance | null | undefined, fallback: Rect) {
  return measureRect(view).then((rect) => (rect && rect.width > 0 ? rect : fallback));
}

async function waitFor<Found>(find: () => Found | null | undefined) {
  const limit = Date.now() + TARGET_WAIT_MS;
  while (!find() && Date.now() < limit) {
    await new Promise((resolve) => setTimeout(resolve, TARGET_POLL_MS));
  }
  return find();
}

function flat(rect: Rect): Landing {
  return { rect, tilt: 0 };
}

export function useFlights(room: Room<PontinhoState>, areas: RefObject<TableAreas>) {
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);
  const { width: windowWidth } = useWindowDimensions();

  const land = useCallback((flightId: number) => setFlights((list) => list.filter((flight) => flight.id !== flightId)), []);

  function startOf(event: MoveEvent, cardId?: string) {
    const current = areas.current;
    const mine = event.playerId === room.sessionId;
    if (cardId && event.kind === "toTable" && room.state.discardTop?.id === cardId) {
      return { view: current.discardView, area: current.discard, width: TABLE_CARD_WIDTH };
    }
    const meldView = cardId ? current.meldCards[cardId] : undefined;
    if (meldView) {
      return { view: meldView, area: current.table, width: MELD_CARD_WIDTH };
    }
    if (mine) {
      return { view: cardId ? current.handCards[cardId] : undefined, area: current.hand, width: handCardWidth(windowWidth) };
    }
    return { view: undefined, area: current.plates[event.playerId], width: OPPONENT_CARD_WIDTH };
  }

  function endOf(event: MoveEvent, startView: HostInstance | null | undefined, cardId?: string) {
    const current = areas.current;
    if (event.kind === "discard") {
      return { area: current.discard, find: undefined };
    }
    return {
      area: current.table,
      find: () => {
        const view = cardId ? areas.current.meldCards[cardId] : undefined;
        return view === startView ? undefined : view;
      },
    };
  }

  function myHand() {
    return [...(room.state.players.get(room.sessionId)?.hand ?? [])].map(({ id }) => id);
  }

  function drawFlight(event: MoveEvent): Flight[] {
    const { stock, hand, plates } = areas.current;
    const mine = event.playerId === room.sessionId;
    const endArea = mine ? hand : plates[event.playerId];
    if (!stock || !endArea) {
      return [];
    }
    nextId.current++;
    const flight = { id: nextId.current, from: Promise.resolve(stock), startWidth: TABLE_CARD_WIDTH, startTilt: STOCK_TILT, delay: 0 };
    if (!mine) {
      return [{ ...flight, to: () => Promise.resolve(flat(endArea)), endWidth: OPPONENT_CARD_WIDTH }];
    }
    const handBeforeDraw = myHand();
    const drawnId = () => myHand().find((id) => !handBeforeDraw.includes(id));
    return [
      {
        ...flight,
        handBeforeDraw,
        reveal: async () => {
          const cardId = await waitFor(drawnId);
          return cardId ? toCardView(cardId) : undefined;
        },
        to: async () => {
          const view = await waitFor(() => areas.current.handCards[drawnId() ?? ""]);
          return { rect: await measureOr(view, endArea), tilt: lastCardTilt(myHand().length) };
        },
        endWidth: handCardWidth(windowWidth),
      },
    ];
  }

  function playFlights(event: MoveEvent): Flight[] {
    const covered = event.kind === "discard" && room.state.discardTop ? toCardView(room.state.discardTop.id) : undefined;
    const cardIds = event.cardIds.length === 0 ? [undefined] : event.cardIds;
    return cardIds.flatMap((cardId, index) => {
      const start = startOf(event, cardId);
      const end = endOf(event, start.view, cardId);
      const { area: startArea } = start;
      const { area: endArea, find } = end;
      if (!startArea || !endArea) {
        return [];
      }
      nextId.current++;
      return [
        {
          id: nextId.current,
          card: cardId ? toCardView(cardId) : undefined,
          covered,
          from: measureOr(start.view, startArea),
          to: () => (find ? waitFor(find).then((view) => measureOr(view, endArea)).then(flat) : Promise.resolve(flat(endArea))),
          startWidth: start.width,
          endWidth: event.kind === "discard" ? TABLE_CARD_WIDTH : MELD_CARD_WIDTH,
          startTilt: 0,
          delay: index * FLIGHT_STAGGER_MS,
        },
      ];
    });
  }

  useServerMessage(room, "move", (event) => {
    const added = event.kind === "draw" ? drawFlight(event) : playFlights(event);
    setFlights((list) => [...list, ...added]);
    added.forEach(({ id }) => setTimeout(() => land(id), FLIGHT_LIMIT_MS));
  });

  return { flights, land };
}
