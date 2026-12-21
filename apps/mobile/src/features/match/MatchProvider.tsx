import { createContext, use, useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { Asset } from "expo-asset";
import { Client, CloseCode, type Room } from "@colyseus/sdk";
import { CLOSE_CODES, ROOM_NAME, type EntryOptions, type PontinhoState } from "@pontinho/protocol";
import { getAccessToken } from "@/shared/api/client";
import { fetchWithTimeout } from "@/shared/api/fetchWithTimeout";
import { profileQueryOptions } from "@/shared/api/profile";
import { queryClient } from "@/shared/api/queryClient";
import { endSession } from "@/shared/api/sessionEnd";
import { CardStyleContext, type CardStyleName } from "@/shared/cards/Card";
import { DECK_IMAGES } from "@/shared/cards/deck";
import { loadCardStyle } from "@/shared/cards/useCardStyle";
import { SERVER_URL } from "@/shared/config/env";
import { onSignedOut } from "@/shared/supabase/session";
import home from "@/messages/home.json";
import { fetchActiveSeat } from "./activeSeat";
import { toJoinFailure } from "./joinFailure";
import { hasChips } from "./state";

export type JoinRequest = EntryOptions & { cardStyle: CardStyleName };

type MatchSession = {
  room?: Room<PontinhoState>;
  connecting: boolean;
  reconnecting: boolean;
  error: string;
  matchAborted: boolean;
  openMatch: boolean;
  canResume: boolean;
  join: (request: JoinRequest) => Promise<void>;
  resume: () => Promise<void>;
  dismissOpenMatch: () => void;
  checkSeat: () => void;
  leave: () => void;
};

type OpenMatch = { reconnectionToken?: string };

type Entry = {
  cardStyle: CardStyleName;
  connect: () => Promise<Room<PontinhoState>>;
  onFailure?: (reason: unknown) => void;
};

const SEAT_HOLD_ATTEMPTS = 29;
const LEAVE_LIMIT_MS = 2000;

const client = new Client(SERVER_URL, { fetchFn: fetchWithTimeout });
const MatchContext = createContext<MatchSession | undefined>(undefined);

function loadDeck(cardStyle: CardStyleName) {
  return Asset.loadAsync(Object.values(DECK_IMAGES[cardStyle]));
}

function matchMake(options: EntryOptions) {
  if ("code" in options) {
    return client.joinById<PontinhoState>(options.code, options);
  }
  if ("friends" in options) {
    return client.create<PontinhoState>(ROOM_NAME, options);
  }
  return client.joinOrCreate<PontinhoState>(ROOM_NAME, options);
}

export function MatchProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<Room<PontinhoState>>();
  const [cardStyle, setCardStyle] = useState<CardStyleName>("jumbo");
  const [error, setError] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [openMatch, setOpenMatch] = useState<OpenMatch>();
  const [matchAborted, setMatchAborted] = useState(false);
  const joining = useRef(false);
  const leaving = useRef<Promise<unknown>>(Promise.resolve());
  const current = useRef<Room<PontinhoState>>(undefined);
  const [seatChecks, setSeatChecks] = useState(0);

  function watch(joined: Room<PontinhoState>, joinedCardStyle: CardStyleName) {
    joined.reconnection.minUptime = 0;
    joined.reconnection.maxRetries = SEAT_HOLD_ATTEMPTS;
    joined.onDrop(() => setReconnecting(true));
    joined.onReconnect(() => setReconnecting(false));
    joined.onLeave((code) => {
      setReconnecting(false);
      if (code === CloseCode.FAILED_TO_RECONNECT) {
        current.current = undefined;
        setRoom(undefined);
        setError(home.connectionClosed);
        returnToSeat();
        return;
      }
      if (code === CloseCode.CONSENTED) {
        return;
      }
      if (code === CLOSE_CODES.matchAborted) {
        setMatchAborted(true);
        return;
      }
      if (!hasChips(joined.state)) {
        current.current = undefined;
        setRoom(undefined);
        setError(home.connectionClosed);
        return;
      }
      reconnectAfterDrop(joined.reconnectionToken, joinedCardStyle);
    });
  }

  async function enter({ cardStyle: entryCardStyle, connect, onFailure = showJoinFailure }: Entry) {
    if (joining.current) {
      return;
    }
    joining.current = true;
    setConnecting(true);
    setError("");
    setOpenMatch(undefined);
    setMatchAborted(false);
    setCardStyle(entryCardStyle);
    try {
      const joined = await connect();
      watch(joined, entryCardStyle);
      current.current = joined;
      setRoom(joined);
    } catch (reason) {
      onFailure(reason);
    }
    joining.current = false;
    setConnecting(false);
  }

  function showJoinFailure(reason: unknown) {
    const failure = toJoinFailure(reason);
    if (failure.kind === "openMatch") {
      setOpenMatch({ reconnectionToken: failure.reconnectionToken });
      return;
    }
    if (failure.kind === "sessionEnded") {
      endSession(failure.reason);
      return;
    }
    if (failure.kind === "profileIncomplete") {
      queryClient.invalidateQueries({ queryKey: profileQueryOptions().queryKey });
      return;
    }
    setError(failure.text);
  }

  function reconnectAfterDrop(reconnectionToken: string, droppedCardStyle: CardStyleName) {
    return enter({
      cardStyle: droppedCardStyle,
      connect: () => client.reconnect<PontinhoState>(reconnectionToken),
      onFailure: () => {
        current.current = undefined;
        setRoom(undefined);
        setError(home.connectionClosed);
        setTimeout(returnToSeat);
      },
    });
  }

  async function returnToSeat() {
    await leaving.current;
    const answer = await fetchActiveSeat();
    if (!answer || joining.current || current.current) {
      return;
    }
    if (!answer.seat) {
      setOpenMatch(undefined);
      return;
    }
    const { reconnectionToken, connected, left } = answer.seat;
    if (connected || left) {
      setOpenMatch({ reconnectionToken });
      return;
    }
    await sitBack(reconnectionToken, () => setOpenMatch({ reconnectionToken }));
  }

  async function sitBack(reconnectionToken: string, onFailure: () => void) {
    const chosenCardStyle = await loadCardStyle();
    await enter({
      cardStyle: chosenCardStyle,
      connect: async () => {
        await loadDeck(chosenCardStyle);
        return client.reconnect<PontinhoState>(reconnectionToken);
      },
      onFailure,
    });
  }

  const lookForSeat = useEffectEvent(() => {
    returnToSeat();
  });
  const checkSeat = useCallback(() => setSeatChecks((checks) => checks + 1), []);

  const leaveOnSignOut = useEffectEvent(() => {
    leave();
    setOpenMatch(undefined);
  });

  useEffect(() => {
    lookForSeat();
  }, [seatChecks]);

  useEffect(() => {
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        lookForSeat();
      }
    });
    const stopListeningSignOut = onSignedOut(() => leaveOnSignOut());
    return () => {
      appState.remove();
      stopListeningSignOut();
    };
  }, []);

  async function join(request: JoinRequest) {
    const { cardStyle: chosenCardStyle, ...options } = request;
    await enter({
      cardStyle: chosenCardStyle,
      connect: async () => {
        await loadDeck(chosenCardStyle);
        client.auth.token = await getAccessToken();
        return matchMake(options);
      },
    });
  }

  async function resume() {
    const answer = await fetchActiveSeat();
    if (answer && !answer.seat) {
      setOpenMatch(undefined);
      setError(home.matchIsOver);
      return;
    }
    const reconnectionToken = answer?.seat?.reconnectionToken ?? openMatch?.reconnectionToken;
    if (reconnectionToken) {
      await sitBack(reconnectionToken, () => {
        setOpenMatch({ reconnectionToken });
        setError(home.connectionClosed);
      });
    }
  }

  function leave() {
    leaving.current = Promise.race([room?.leave(), new Promise((resolve) => setTimeout(resolve, LEAVE_LIMIT_MS))]);
    current.current = undefined;
    setRoom(undefined);
    setMatchAborted(false);
  }

  return (
    <MatchContext
      value={{
        room,
        connecting,
        reconnecting,
        error,
        matchAborted,
        openMatch: openMatch !== undefined,
        canResume: openMatch?.reconnectionToken !== undefined,
        join,
        resume,
        dismissOpenMatch: () => setOpenMatch(undefined),
        checkSeat,
        leave,
      }}
    >
      <CardStyleContext value={cardStyle}>{children}</CardStyleContext>
    </MatchContext>
  );
}

export function useMatch() {
  const session = use(MatchContext);
  if (!session) {
    throw new Error("useMatch precisa estar dentro de MatchProvider");
  }
  return session;
}
