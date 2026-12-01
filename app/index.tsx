import { Link } from "expo-router";
import { Text, View } from "react-native";
import { Button, Card, ScreenContainer } from "@/components/ui";

export default function WelcomeScreen() {
  return (
    <ScreenContainer className="justify-between">
      <View className="flex-1 justify-center">
        <View className="mb-8 h-16 w-16 items-center justify-center rounded-3xl bg-accent">
          <Text className="text-3xl">▦</Text>
        </View>
        <Text className="text-sm font-semibold uppercase tracking-[3px] text-primary">SMARTLOCKER</Text>
        <Text className="mt-4 text-4xl font-bold leading-[46px] text-ink">Gửi nhận thông minh, an tâm mỗi ngày.</Text>
        <Text className="mt-4 text-base leading-6 text-muted">Quản lý ngăn tủ và theo dõi trạng thái giao nhận thuận tiện ngay trên điện thoại.</Text>
        <Card className="mt-8">
          <Text className="text-base font-semibold text-ink">Mọi thứ trong tầm tay</Text>
          <Text className="mt-2 text-sm leading-5 text-muted">Theo dõi ngăn tủ, giao nhận và trạng thái thiết bị trên một ứng dụng.</Text>
        </Card>
      </View>
      <Link href="/(auth)/login" asChild><Button title="Bắt đầu" /></Link>
    </ScreenContainer>
  );
}
