import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { NICKNAME_MAX_LENGTH, nicknameSchema, phoneSchema } from "@pontinho/api-contract";
import { toPhone, toPhoneInput } from "@/shared/format/phone";
import { Button } from "@/shared/ui/Button";
import { ErrorLine } from "@/shared/ui/Notice";
import { PhoneField } from "@/shared/ui/PhoneField";
import { TextField } from "@/shared/ui/TextField";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import profile from "@/messages/profile.json";
import { typedError } from "./useProfileSetup";

type SaveProps = { saving: boolean; error: string; onCancel: () => void };

export function NicknameSheet({ current, saving, error, onSave, onCancel }: SaveProps & { current: string; onSave: (nickname: string) => void }) {
  const [nickname, setNickname] = useState(current);
  const [left, setLeft] = useState(false);
  const valid = nicknameSchema.safeParse(nickname).success;
  const canSave = valid && !saving;

  function save() {
    if (!canSave) {
      return;
    }
    onSave(nickname.trim());
  }

  return (
    <>
      <View style={styles.field}>
        <TextField
          label={profile.nicknameLabel}
          value={nickname}
          onChangeText={setNickname}
          maxLength={NICKNAME_MAX_LENGTH}
          onBlur={() => setLeft(true)}
          error={typedError({ text: nickname, length: NICKNAME_MAX_LENGTH, left, valid, message: profile.invalidNickname })}
          onSubmitEditing={save}
          autoFocus
        />
        <Text style={styles.hint}>{profile.nicknameHint}</Text>
      </View>
      <ErrorLine text={error} />
      <Button title={saving ? profile.saving : profile.save} onPress={save} disabled={!canSave} loading={saving} />
      <Button title={profile.cancel} onPress={onCancel} variant="secondary" disabled={saving} />
    </>
  );
}

export function PhoneSheet({ current, saving, error, onSave, onCancel }: SaveProps & { current: string; onSave: (phone: string) => void }) {
  const [input, setInput] = useState(() => toPhoneInput(current));
  const phone = toPhone(input);
  const canSave = phoneSchema.safeParse(phone).success && !saving;

  function save() {
    if (!canSave) {
      return;
    }
    onSave(phone);
  }

  return (
    <>
      <PhoneField value={input} onChange={setInput} onSubmitEditing={save} autoFocus />
      <ErrorLine text={error} />
      <Button title={saving ? profile.saving : profile.save} onPress={save} disabled={!canSave} loading={saving} />
      <Button title={profile.cancel} onPress={onCancel} variant="secondary" disabled={saving} />
    </>
  );
}

export function DeleteSheet({ deleting, error, onDelete, onCancel }: { deleting: boolean; error: string; onDelete: () => void; onCancel: () => void }) {
  return (
    <>
      <Text accessibilityRole="header" style={styles.title}>
        {profile.deleteTitle}
      </Text>
      <Text style={styles.message}>{profile.deleteMessage}</Text>
      <ErrorLine text={error} />
      <Button title={profile.deleteAccount} onPress={onDelete} variant="danger" loading={deleting} />
      <Button title={profile.cancel} onPress={onCancel} variant="secondary" disabled={deleting} />
    </>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 19, fontFamily: fonts.display },
  message: { color: colors.textSoft, fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
  field: { gap: 7 },
  hint: { color: colors.muted, fontSize: 12.5, fontFamily: fonts.medium },
});
