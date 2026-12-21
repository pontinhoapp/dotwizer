import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isValidCpf, NICKNAME_MAX_LENGTH, nicknameSchema, phoneSchema, type ApiErrorCode } from "@pontinho/api-contract";
import { ApiError } from "@/shared/api/client";
import { profileQueryOptions, register } from "@/shared/api/profile";
import { clearSignUpDraft, readSignUpDraft, updateSignUpDraft } from "@/shared/api/signUpDraft";
import { CPF_INPUT_LENGTH, cpfDigits, formatCpf } from "@/shared/format/cpf";
import { formatPhone, toPhone, toPhoneInput, type PhoneInput } from "@/shared/format/phone";
import profileMessages from "@/messages/profile.json";
import { BIRTH_DATE_INPUT_LENGTH, formatBirthDateInput, toBirthDateInput, toIsoDate } from "./birthDate";

const FIELD_ERROR_CODES: ApiErrorCode[] = ["cpfAlreadyRegistered", "underage", "registrationLocked"];

function errorCodeOf(error: Error | null) {
  if (error instanceof ApiError) {
    return error.code;
  }
  return undefined;
}

export function typedError({ text, length, left, valid, message }: { text: string; length: number; left: boolean; valid: boolean; message: string }) {
  const typed = text.length > 0 && (left || text.length === length);
  if (typed && !valid) {
    return message;
  }
  return "";
}

export function useProfileSetup({ onSaved, onLocked }: { onSaved?: () => void; onLocked?: () => void } = {}) {
  const queryClient = useQueryClient();
  const profile = queryClient.getQueryData(profileQueryOptions().queryKey);
  const accountEmail = profile?.email;
  const [draft] = useState(() => readSignUpDraft({ accountEmail }));
  const [fullName, setFullName] = useState(draft.fullName ?? "");
  const [cpfText, setCpfText] = useState(draft.cpfText ?? "");
  const [cpfLeft, setCpfLeft] = useState(false);
  const [birthDateText, setBirthDateText] = useState(() => draft.birthDateText ?? (profile?.birthDate ? toBirthDateInput(profile.birthDate) : ""));
  const [birthDateLeft, setBirthDateLeft] = useState(false);
  const [phoneInput, setPhoneInput] = useState(() => draft.phoneInput ?? toPhoneInput(profile?.phone));
  const [phoneLeft, setPhoneLeft] = useState(false);
  const [nickname, setNickname] = useState(draft.nickname ?? profile?.nickname ?? "");
  const [nicknameLeft, setNicknameLeft] = useState(Boolean(profile?.nickname));
  const [confirming, setConfirming] = useState(false);
  const save = useMutation({
    mutationFn: register,
    onSuccess: (saved) => {
      clearSignUpDraft();
      onSaved?.();
      queryClient.setQueryData(profileQueryOptions().queryKey, saved);
    },
    onError: (error) => {
      setConfirming(false);
      if (errorCodeOf(error) === "registrationLocked") {
        clearSignUpDraft();
        queryClient.invalidateQueries({ queryKey: profileQueryOptions().queryKey });
        onLocked?.();
      }
    },
  });

  useEffect(() => {
    updateSignUpDraft({ fullName, cpfText, birthDateText, phoneInput, nickname });
  }, [fullName, cpfText, birthDateText, phoneInput, nickname]);

  useEffect(() => {
    if (accountEmail) {
      updateSignUpDraft({ email: accountEmail });
    }
  }, [accountEmail]);

  const cpf = cpfDigits(cpfText);
  const cpfValid = isValidCpf(cpf);
  const birthDate = toIsoDate(birthDateText);
  const phone = toPhone(phoneInput);
  const phoneValid = phoneSchema.safeParse(phone).success;
  const nicknameValid = nicknameSchema.safeParse(nickname).success;
  const canSave = fullName.trim().length > 0 && cpfValid && birthDate !== undefined && phoneValid && nicknameValid;
  const errorCode = errorCodeOf(save.error);

  function edit(setter: (text: string) => void) {
    return (text: string) => {
      save.reset();
      setter(text);
    };
  }

  function fieldError(code: ApiErrorCode, typed: string) {
    if (errorCode === code && save.error) {
      return save.error.message;
    }
    return typed;
  }

  function submit() {
    if (!canSave || birthDate === undefined) {
      return;
    }
    save.mutate({ fullName: fullName.trim(), cpf, birthDate, phone, nickname: nickname.trim() });
  }

  return {
    fullName,
    changeFullName: edit(setFullName),
    cpfText,
    changeCpf: edit((text) => setCpfText(formatCpf(text))),
    leaveCpf: () => setCpfLeft(true),
    cpfError: fieldError(
      "cpfAlreadyRegistered",
      typedError({ text: cpfText, length: CPF_INPUT_LENGTH, left: cpfLeft, valid: cpfValid, message: profileMessages.invalidCpf }),
    ),
    birthDateText,
    changeBirthDate: edit((text) => setBirthDateText(formatBirthDateInput(text))),
    leaveBirthDate: () => setBirthDateLeft(true),
    birthDateError: fieldError(
      "underage",
      typedError({ text: birthDateText, length: BIRTH_DATE_INPUT_LENGTH, left: birthDateLeft, valid: birthDate !== undefined, message: profileMessages.invalidBirthDate }),
    ),
    phoneInput,
    phoneText: formatPhone(phone),
    changePhone: (input: PhoneInput) => {
      save.reset();
      setPhoneInput(input);
    },
    leavePhone: () => setPhoneLeft(true),
    phoneInvalid: phoneLeft && !phoneValid,
    nickname,
    changeNickname: edit(setNickname),
    leaveNickname: () => setNicknameLeft(true),
    nicknameError: typedError({ text: nickname, length: NICKNAME_MAX_LENGTH, left: nicknameLeft, valid: nicknameValid, message: profileMessages.invalidNickname }),
    canSave,
    confirming,
    review: () => setConfirming(canSave),
    fix: () => setConfirming(false),
    saving: save.isPending,
    saved: save.isSuccess,
    error: save.error && !FIELD_ERROR_CODES.some((code) => code === errorCode) ? save.error.message : "",
    submit,
  };
}
