import "../global.css";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppState } from "react-native";
import * as Linking from "expo-linking";
import { useState } from "react";
import { useEffect } from "react";
import { useAuthStore } from "@/features/auth/authStore";
import { getSupabaseClient } from "@/lib/supabase";

function AuthNavigation() {
  const router = useRouter();
  const segments = useSegments();
  const status = useAuthStore((state) => state.status);
  const identity = useAuthStore((state) => state.identity);
  const passwordRecovery = useAuthStore((state) => state.passwordRecovery);
  const routeSegments = segments as string[];
  const group = routeSegments[0];

  useEffect(() => {
    if (status === "loading") return;
    if (passwordRecovery) {
      if (routeSegments[1] !== "reset-password") router.replace("/(auth)/reset-password" as Href);
      return;
    }
    if (status !== "signedIn" || !identity) {
      if (group !== "(auth)") router.replace("/(auth)/login");
      return;
    }
    const destinations = { ADMIN: "/(admin)", USER: "/(user)", SHIPPER: "/(shipper)" } as const;
    const expectedGroup = { ADMIN: "(admin)", USER: "(user)", SHIPPER: "(shipper)" }[identity.role];
    if (group !== expectedGroup) router.replace(destinations[identity.role] as Href);
  }, [group, identity, passwordRecovery, router, routeSegments, status]);

  return null;
}

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" backgroundColor="#F5F7F4" />
        <AuthBootstrap />
        <AuthNavigation />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#F5F7F4" } }} />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function AuthBootstrap() {
  const initialize = useAuthStore((state) => state.initialize);
  useEffect(() => {
    const stopAuth = initialize();
    const supabase = getSupabaseClient();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void supabase.auth.startAutoRefresh();
      else void supabase.auth.stopAutoRefresh();
    });
    if (AppState.currentState === "active") void supabase.auth.startAutoRefresh();
    const handleUrl = async (url: string) => {
      const parsed = Linking.parse(url);
      const params = parsed.queryParams ?? {};
      const code = params.code;
      const tokenHash = params.token_hash;
      const otpType = params.type;
      if (typeof code === "string") {
        await getSupabaseClient().auth.exchangeCodeForSession(code);
      } else if (typeof tokenHash === "string" && otpType === "recovery") {
        await getSupabaseClient().auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
      }
    };
    const reportLinkError = () => useAuthStore.setState({ error: "Liên kết xác thực không hợp lệ hoặc đã hết hạn." });
    const links = Linking.addEventListener("url", ({ url }) => { void handleUrl(url).catch(reportLinkError); });
    void Linking.getInitialURL().then((url) => { if (url) return handleUrl(url).catch(reportLinkError); });
    return () => { links.remove(); appState.remove(); stopAuth(); void supabase.auth.stopAutoRefresh(); };
  }, [initialize]);
  return null;
}
