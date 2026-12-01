import { Text, View } from "react-native";
import { Button, Card, ScreenContainer } from "@/components/ui";
import { useAuthStore } from "./authStore";
import type { AppRole } from "./types";

const roleLabels: Record<AppRole, string> = { ADMIN: "Quản trị viên", USER: "Người dùng", SHIPPER: "Shipper" };

export function RoleHomeScreen({ role }: { role: AppRole }) {
  const identity = useAuthStore((state) => state.identity);
  const signOut = useAuthStore((state) => state.signOut);
  return (
    <ScreenContainer className="justify-center gap-6">
      <View>
        <Text className="text-sm font-semibold uppercase tracking-[3px] text-primary">SMARTLOCKER</Text>
        <Text className="mt-3 text-3xl font-bold text-ink">Xin chào, {identity?.fullName}</Text>
        <Text className="mt-2 text-base text-muted">Bạn đang đăng nhập với vai trò {roleLabels[role]}.</Text>
      </View>
      <Card><Text className="text-sm text-muted">{identity?.email}</Text></Card>
      <Button title="Đăng xuất" variant="outline" onPress={() => { void signOut().catch(() => undefined); }} />
    </ScreenContainer>
  );
}
