import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Address } from "@pontinho/api-contract";
import { useQuery } from "@tanstack/react-query";
import { profileQueryOptions } from "@/shared/api/profile";
import { maskCpf } from "@/shared/format/cpf";
import { formatPhone } from "@/shared/format/phone";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Icon } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { Sheet } from "@/shared/ui/Sheet";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import auth from "@/messages/auth.json";
import lobby from "@/messages/lobby.json";
import profileMessages from "@/messages/profile.json";
import { toBirthDateInput } from "./birthDate";
import { AddressSheet } from "./AddressSheet";
import { PhoneSheet } from "./ProfileSheets";
import { useProfileUpdate } from "./useProfileUpdate";

const UNKNOWN = "—";

export function PersonalInfoScreen() {
  const { data: profile, isError, refetch } = useQuery(profileQueryOptions());
  const [sheet, setSheet] = useState<"phone" | "address">();
  const closeSheet = () => setSheet(undefined);
  const update = useProfileUpdate({ onSaved: closeSheet });

  function close() {
    update.reset();
    closeSheet();
  }

  return (
    <Screen>
      <ScreenHeader title={profileMessages.personalInfo} backLabel={lobby.back} onBack={goBackOrHome} />
      {isError && <Notice text={profileMessages.loadFailed} tone="danger" onRetry={() => refetch()} />}
      {profile && (
        <>
          <View style={styles.box}>
            <InfoLine label={profileMessages.fullNameLabel} value={profile.fullName ?? UNKNOWN} />
            <InfoLine label={profileMessages.cpfLabel} value={profile.cpf ? maskCpf(profile.cpf) : UNKNOWN} />
            <InfoLine label={profileMessages.birthDateLabel} value={profile.birthDate ? toBirthDateInput(profile.birthDate) : UNKNOWN} />
            <InfoLine label={auth.emailLabel} value={profile.email} />
            <InfoLine label={profileMessages.phoneLabel} value={profile.phone ? formatPhone(profile.phone) : UNKNOWN} onChange={() => setSheet("phone")} />
            <InfoLine label={profileMessages.addressLabel} value={addressSummary(profile.address)} onChange={() => setSheet("address")} last />
          </View>
          <Text style={styles.label}>{profileMessages.lockedFields}</Text>
        </>
      )}
      <Sheet visible={sheet !== undefined} onClose={close}>
        {sheet === "phone" && <PhoneSheet current={profile?.phone ?? ""} saving={update.saving} error={update.error} onSave={(phone) => update.save({ phone })} onCancel={close} />}
        {sheet === "address" && <AddressSheet current={profile?.address ?? null} saving={update.saving} error={update.error} onSave={(address) => update.save({ address })} onCancel={close} />}
      </Sheet>
    </Screen>
  );
}

function addressSummary(address: Address | null) {
  if (!address) {
    return UNKNOWN;
  }
  return `${address.street}, ${address.number} · ${address.city}/${address.state}`;
}

type InfoLineProps = { label: string; value: string; onChange?: () => void; last?: boolean };

function InfoLine({ label, value, onChange, last = false }: InfoLineProps) {
  return (
    <View style={[styles.infoLine, !last && styles.divided]}>
      <View style={styles.flex}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
      {onChange ? (
        <Pressable onPress={onChange} accessibilityRole="button" accessibilityLabel={`${profileMessages.change} ${label}`} style={styles.changeButton}>
          <Text style={styles.changeText}>{profileMessages.change}</Text>
        </Pressable>
      ) : (
        <Icon name="lock" size={16} color={colors.muted} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0, gap: 2 },
  label: { color: colors.muted, fontSize: 12, fontFamily: fonts.regular },
  box: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  divided: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  infoLine: { minHeight: 54, paddingVertical: 6, flexDirection: "row", alignItems: "center", gap: 12 },
  infoValue: { color: colors.text, fontSize: 15, fontFamily: fonts.semibold, fontVariant: ["tabular-nums"] },
  changeButton: { height: 36, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.option, justifyContent: "center" },
  changeText: { color: colors.text, fontSize: 13, fontFamily: fonts.semibold },
});
