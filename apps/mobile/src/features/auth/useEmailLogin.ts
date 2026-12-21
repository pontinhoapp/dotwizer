import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAuthApiError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { clearSessionEnd } from "@/shared/api/sessionEnd";
import { supabase } from "@/shared/supabase/client";
import auth from "@/messages/auth.json";
import errors from "@/messages/errors.json";
import { useSession, type EntryHold } from "./SessionProvider";

export const CODE_LENGTH = 6;
const NETWORK_FAILURE_STATUS = 0;

async function sendEmailCode({ email, shouldCreateUser }: { email: string; shouldCreateUser: boolean }) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser } });
  if (error) {
    throw error;
  }
}

async function verifyEmailCode({ email, code }: { email: string; code: string }) {
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) {
    throw error;
  }
}

async function signInWithPassword({ email, password }: { email: string; password: string }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw error;
  }
}

const AUTH_CODE_TEXTS: Record<string, string> = {
  invalid_credentials: auth.wrongPassword,
  over_email_send_rate_limit: errors.tooManyRequests,
  over_request_rate_limit: errors.tooManyRequests,
  otp_expired: auth.invalidCode,
  email_address_invalid: auth.sendFailed,
  weak_password: auth.weakPassword,
};

type AuthTexts = { fallback: string; serverFailure: string };

export function authErrorText(error: Error | null, { fallback, serverFailure }: AuthTexts) {
  if (!error) {
    return "";
  }
  if (isAuthRetryableFetchError(error)) {
    return error.status === NETWORK_FAILURE_STATUS ? errors.unreachable : serverFailure;
  }
  if (!isAuthApiError(error) || !error.code) {
    return fallback;
  }
  return AUTH_CODE_TEXTS[error.code] ?? fallback;
}

const SEND_TEXTS: AuthTexts = { fallback: auth.sendFailed, serverFailure: auth.sendFailed };
const VERIFY_TEXTS: AuthTexts = { fallback: auth.invalidCode, serverFailure: errors.generic };
const PASSWORD_TEXTS: AuthTexts = { fallback: auth.wrongPassword, serverFailure: errors.generic };

type Options = { initialEmail?: string; hold?: EntryHold; onVerified?: (password: string) => void };

export function useEmailLogin({ initialEmail = "", hold, onVerified }: Options = {}) {
  const { holdEntry, releaseEntry } = useSession();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const sendCode = useMutation({ mutationFn: sendEmailCode });
  const verifyCode = useMutation({
    mutationFn: verifyEmailCode,
    onMutate: () => {
      if (hold) {
        holdEntry(hold);
      }
    },
    onError: releaseEntry,
    onSuccess: () => onVerified?.(password),
  });
  const passwordLogin = useMutation({ mutationFn: signInWithPassword });

  const signingInOrSending = sendCode.isPending || passwordLogin.isPending;
  const canRequestCode = email.trim().length > 0 && !signingInOrSending;
  const canConfirmCode = code.trim().length === CODE_LENGTH && !verifyCode.isPending;
  const canSignInWithPassword = email.trim().length > 0 && password.length > 0 && !signingInOrSending;

  function requestCode() {
    if (!canRequestCode) {
      return;
    }
    clearSessionEnd();
    passwordLogin.reset();
    sendCode.mutate({ email: email.trim(), shouldCreateUser: hold !== "newPassword" });
  }

  function confirmCode() {
    if (!canConfirmCode) {
      return;
    }
    verifyCode.mutate({ email: email.trim(), code: code.trim() });
  }

  function signIn() {
    if (!canSignInWithPassword) {
      return;
    }
    clearSessionEnd();
    sendCode.reset();
    passwordLogin.mutate({ email: email.trim(), password });
  }

  function changeEmail() {
    sendCode.reset();
    verifyCode.reset();
    setCode("");
  }

  return {
    emailError: authErrorText(sendCode.error, SEND_TEXTS),
    codeError: authErrorText(verifyCode.error, VERIFY_TEXTS),
    passwordError: authErrorText(passwordLogin.error, PASSWORD_TEXTS),
    email,
    setEmail,
    code,
    setCode,
    codeSent: sendCode.isSuccess,
    sending: sendCode.isPending,
    checking: verifyCode.isPending,
    verified: verifyCode.isSuccess,
    password,
    setPassword,
    signingIn: passwordLogin.isPending,
    canSignInWithPassword,
    signIn,
    canRequestCode,
    canConfirmCode,
    requestCode,
    confirmCode,
    changeEmail,
  };
}
