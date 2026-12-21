import type { PhoneInput } from "@/shared/format/phone";

type SignUpDraft = {
  email: string;
  fullName: string;
  cpfText: string;
  birthDateText: string;
  phoneInput: PhoneInput;
  nickname: string;
};

let draft: Partial<SignUpDraft> = {};

function normalizeEmail(email = "") {
  return email.trim().toLowerCase();
}

export function readSignUpDraft({ accountEmail }: { accountEmail?: string } = {}) {
  if (accountEmail && normalizeEmail(accountEmail) !== normalizeEmail(draft.email)) {
    return {};
  }
  return draft;
}

export function updateSignUpDraft(changes: Partial<SignUpDraft>) {
  draft = { ...draft, ...changes };
}

export function clearSignUpDraft() {
  draft = {};
}
