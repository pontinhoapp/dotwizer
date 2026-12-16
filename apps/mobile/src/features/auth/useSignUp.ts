import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAuthApiError } from "@supabase/supabase-js";
import { profileQueryOptions } from "@/shared/api/profile";
import { supabase } from "@/shared/supabase/client";
import errors from "@/messages/errors.json";
import { authErrorText, useEmailLogin } from "./useEmailLogin";

const PASSWORD_MIN_LENGTH = 8;
const SAME_PASSWORD = "same_password";
const PREPARE_TEXTS = { fallback: errors.generic, serverFailure: errors.generic };

type SignUpStep = "account" | "details" | "code";
type Props = { onReady: () => void; onExistingAccount: () => void };

async function savePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error && !(isAuthApiError(error) && error.code === SAME_PASSWORD)) {
    throw error;
  }
}

export function useSignUp({ onReady, onExistingAccount }: Props) {
  const queryClient = useQueryClient();
  const [accountFilled, setAccountFilled] = useState(false);
  const prepare = useMutation({
    mutationFn: async (password: string) => {
      const profile = await queryClient.fetchQuery({ ...profileQueryOptions(), staleTime: 0 });
      if (profile.complete) {
        return { existingAccount: true };
      }
      await savePassword(password);
      return { existingAccount: false };
    },
    onSuccess: ({ existingAccount }) => (existingAccount ? onExistingAccount() : onReady()),
  });
  const login = useEmailLogin({ hold: "signUp", onVerified: (password) => prepare.mutate(password) });
  const canContinue = login.email.trim().length > 0 && login.password.length >= PASSWORD_MIN_LENGTH && !prepare.isPending;

  function currentStep(): SignUpStep {
    if (login.verified) {
      return prepare.isError ? "account" : "details";
    }
    if (login.codeSent) {
      return "code";
    }
    return accountFilled && !login.emailError ? "details" : "account";
  }

  function continueToDetails() {
    if (!canContinue) {
      return;
    }
    if (login.verified) {
      prepare.mutate(login.password);
      return;
    }
    login.changeEmail();
    setAccountFilled(true);
  }

  function backToAccount() {
    login.changeEmail();
    setAccountFilled(false);
  }

  return {
    login,
    step: currentStep(),
    verified: login.verified,
    preparing: prepare.isPending,
    passwordError: authErrorText(prepare.error, PREPARE_TEXTS),
    canContinue,
    continueToDetails,
    backToAccount,
  };
}
