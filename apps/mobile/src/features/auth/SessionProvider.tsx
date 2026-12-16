import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import type { DevLoginResponse } from "@pontinho/api-contract";
import { endDevLogin, useDevLogin } from "@/shared/api/devLogin";
import { supabase } from "@/shared/supabase/client";

export type EntryHold = "newPassword" | "signUp" | "welcome";

type SessionState = {
  userId: string | null | undefined;
  entryHold: EntryHold | undefined;
  holdEntry: (reason: EntryHold) => void;
  releaseEntry: () => void;
};

const SessionContext = createContext<SessionState | undefined>(undefined);

function signedInUserId(session: Session | null | undefined, devLogin: DevLoginResponse | undefined) {
  if (devLogin) {
    return devLogin.userId;
  }
  if (session === undefined) {
    return undefined;
  }
  return session?.user.id ?? null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>();
  const [entryHold, setEntryHold] = useState<EntryHold>();
  const releaseEntry = useCallback(() => setEntryHold(undefined), []);
  const devLogin = useDevLogin();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT") {
        queryClient.clear();
        endDevLogin();
        setEntryHold(undefined);
      }
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const state = {
    userId: signedInUserId(session, devLogin),
    entryHold,
    holdEntry: setEntryHold,
    releaseEntry,
  };

  return <SessionContext value={state}>{children}</SessionContext>;
}

export function useSession() {
  const state = use(SessionContext);
  if (!state) {
    throw new Error("useSession precisa estar dentro de SessionProvider");
  }
  return state;
}
