import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/mobile";
import examples from "libphonenumber-js/mobile/examples";

const REGIONAL_INDICATOR_OFFSET = 127397;
const MAX_DIGITS = 15;
const EMPTY_PHONE: PhoneInput = { country: "BR", text: "" };

export type PhoneInput = { country: CountryCode; text: string };
export type Country = { code: CountryCode; name: string; flag: string; callingCode: string };

const countryNames = "DisplayNames" in Intl ? new Intl.DisplayNames(["pt-BR"], { type: "region" }) : undefined;

export function countryOf(code: CountryCode): Country {
  return {
    code,
    name: countryNames?.of(code) ?? code,
    flag: String.fromCodePoint(...[...code].map((letter) => letter.charCodeAt(0) + REGIONAL_INDICATOR_OFFSET)),
    callingCode: `+${getCountryCallingCode(code)}`,
  };
}

export const COUNTRIES = getCountries()
  .map(countryOf)
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

function searchable(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function searchCountries(search: string) {
  const term = searchable(search.trim());
  return COUNTRIES.filter(({ name, callingCode }) => searchable(name).includes(term) || callingCode.includes(term));
}

export function phoneExample(country: CountryCode) {
  return getExampleNumber(country, examples)?.formatNational() ?? "";
}

export function toPhoneInput(phone: string | null | undefined): PhoneInput {
  const parsed = phone ? parsePhoneNumberFromString(phone) : undefined;
  if (!parsed?.country) {
    return EMPTY_PHONE;
  }
  return { country: parsed.country, text: parsed.formatNational() };
}

function digitsOf(text: string) {
  return text.replace(/\D/g, "").slice(0, MAX_DIGITS);
}

export function typePhone(previous: PhoneInput, text: string): PhoneInput {
  if (text.trim().startsWith("+")) {
    const pasted = toPhoneInput(text);
    return pasted.text ? pasted : previous;
  }
  const digits = digitsOf(text);
  const erasedOnlySymbol = text.length < previous.text.length && digits === digitsOf(previous.text);
  return { country: previous.country, text: new AsYouType(previous.country).input(erasedOnlySymbol ? digits.slice(0, -1) : digits) };
}

export function toPhone({ country, text }: PhoneInput) {
  return parsePhoneNumberFromString(text, country)?.number ?? "";
}

export function formatPhone(phone: string) {
  return parsePhoneNumberFromString(phone)?.formatInternational() ?? phone;
}
