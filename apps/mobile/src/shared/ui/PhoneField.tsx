import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { countryOf, phoneExample, searchCountries, typePhone, type Country, type PhoneInput } from "@/shared/format/phone";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import profile from "@/messages/profile.json";
import { Button } from "./Button";
import { Sheet } from "./Sheet";
import { TextField } from "./TextField";

type Props = { value: PhoneInput; onChange: (value: PhoneInput) => void; onBlur?: () => void; onSubmitEditing?: () => void; invalid?: boolean; autoFocus?: boolean };

export function PhoneField({ value, onChange, onBlur, onSubmitEditing, invalid = false, autoFocus }: Props) {
  const [choosing, setChoosing] = useState(false);
  const country = countryOf(value.country);

  function choose(chosen: Country) {
    setChoosing(false);
    onChange(typePhone({ country: chosen.code, text: "" }, value.text));
  }

  return (
    <>
      <TextField
        label={profile.phoneLabel}
        value={value.text}
        onChangeText={(text) => onChange(typePhone(value, text))}
        placeholder={phoneExample(value.country)}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        onBlur={onBlur}
        onSubmitEditing={onSubmitEditing}
        invalid={invalid}
        autoFocus={autoFocus}
        leading={
          <Pressable onPress={() => setChoosing(true)} accessibilityRole="button" accessibilityLabel={`${country.name} ${country.callingCode}`} style={styles.country}>
            <Text style={styles.flag}>{country.flag}</Text>
            <Text style={styles.code}>{country.callingCode}</Text>
            <Text style={styles.arrow}>▾</Text>
          </Pressable>
        }
      />
      <Sheet visible={choosing} onClose={() => setChoosing(false)}>
        <CountryList onChoose={choose} />
        <Button title={profile.cancel} onPress={() => setChoosing(false)} variant="secondary" />
      </Sheet>
    </>
  );
}

function CountryList({ onChoose }: { onChoose: (country: Country) => void }) {
  const [search, setSearch] = useState("");

  return (
    <>
      <TextField label={profile.searchCountry} value={search} onChangeText={setSearch} autoCorrect={false} />
      <FlatList
        data={searchCountries(search)}
        keyExtractor={({ code }) => code}
        keyboardShouldPersistTaps="handled"
        style={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{profile.countryNotFound}</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => onChoose(item)} accessibilityRole="button" style={styles.option}>
            <Text style={styles.flag}>{item.flag}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.optionCode}>{item.callingCode}</Text>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  country: { height: 54, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 6 },
  flag: { fontSize: 20 },
  code: { color: colors.text, fontSize: 16, fontFamily: fonts.medium },
  arrow: { color: colors.muted, fontSize: 14 },
  list: { height: 340 },
  option: { height: 52, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.divider },
  name: { flex: 1, color: colors.text, fontSize: 16, fontFamily: fonts.medium },
  optionCode: { color: colors.muted, fontSize: 14, fontFamily: fonts.regular, fontVariant: ["tabular-nums"] },
  empty: { paddingVertical: 16, color: colors.muted, fontSize: 15, fontFamily: fonts.regular },
});
