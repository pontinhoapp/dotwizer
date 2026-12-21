import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import * as Linking from "expo-linking";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Onest_400Regular } from "@expo-google-fonts/onest/400Regular";
import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_600SemiBold } from "@expo-google-fonts/onest/600SemiBold";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Unbounded_600SemiBold } from "@expo-google-fonts/unbounded/600SemiBold";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider, useSession } from "@/features/auth/SessionProvider";
import { MatchProvider, useMatch } from "@/features/match/MatchProvider";
import { ProfileLoadError } from "@/features/profile/ProfileLoadError";
import { useProfile } from "@/features/profile/useProfile";
import { queryClient } from "@/shared/api/queryClient";
import { useFriendsLinkAfterLogin } from "@/shared/navigation/friendsLink";
import { colors } from "@/shared/theme/colors";
import { AppSplash } from "@/shared/ui/AppSplash";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <MatchProvider>
            <Routes />
          </MatchProvider>
        </SessionProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function Routes() {
  const { userId, entryHold } = useSession();
  const linkingUrl = Linking.useLinkingURL();
  const signedIn = Boolean(userId);
  const { profile, loading, failed, retry } = useProfile({ signedIn: signedIn && entryHold !== "signUp" });
  const [fontsLoaded, fontsFailed] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_600SemiBold, Onest_700Bold, Unbounded_600SemiBold });
  const [splashFinished, setSplashFinished] = useState(false);
  const fontsReady = fontsLoaded || fontsFailed !== null;
  const ready = userId !== undefined && !loading && fontsReady;

  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hide();
    }
  }, [fontsReady]);

  return (
    <View style={styles.app}>
      {ready && <AppContent signedIn={signedIn} profileComplete={profile?.complete === true} failed={failed} retry={retry} linkingUrl={linkingUrl} />}
      {!splashFinished && <AppSplash fontsReady={fontsReady} appReady={ready} onFinished={() => setSplashFinished(true)} />}
    </View>
  );
}

type AppContentProps = { signedIn: boolean; profileComplete: boolean; failed: boolean; retry: () => void; linkingUrl: string | null };

function AppContent({ signedIn, profileComplete, failed, retry, linkingUrl }: AppContentProps) {
  const { room } = useMatch();
  const { entryHold } = useSession();
  const canEnter = signedIn && !entryHold;
  useFriendsLinkAfterLogin(linkingUrl, canEnter && profileComplete);

  if (failed) {
    return <ProfileLoadError onRetry={retry} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night } }}>
      <Stack.Protected guard={!signedIn || entryHold === "signUp"}>
        <Stack.Screen name="(auth)/login" />
        <Stack.Screen name="(auth)/signup" />
        <Stack.Screen name="(auth)/recover" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && entryHold === "newPassword"}>
        <Stack.Screen name="(auth)/new-password" />
      </Stack.Protected>
      <Stack.Protected guard={(canEnter && !profileComplete) || entryHold === "welcome"}>
        <Stack.Screen name="(auth)/profile-setup" />
      </Stack.Protected>
      <Stack.Protected guard={canEnter && profileComplete}>
        <Stack.Screen name="index" />
        <Stack.Screen name="lobby" />
        <Stack.Screen name="training" />
        <Stack.Screen name="amigos/index" />
        <Stack.Screen name="amigos/[codigo]" />
        <Stack.Screen name="store" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="personal-info" />
        <Stack.Screen name="payments" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="appearance" />
        <Stack.Screen name="security" />
        <Stack.Screen name="stats" />
        <Stack.Screen name="statement" />
        <Stack.Screen name="level" />
        <Stack.Screen name="check-in" />
        <Stack.Screen name="manual" />
        <Stack.Screen name="help" />
        <Stack.Protected guard={room !== undefined}>
          <Stack.Screen name="match" options={{ gestureEnabled: false }} />
        </Stack.Protected>
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.feltNight },
});
