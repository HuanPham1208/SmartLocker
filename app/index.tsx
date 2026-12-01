import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function WelcomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-50 px-6">
      <Text className="text-3xl font-bold text-slate-900">SmartLocker</Text>
      <Text className="mt-3 text-center text-base text-slate-600">
        Quản lý ngăn tủ thông minh của bạn
      </Text>
      <Link href="/(auth)/login" className="mt-8 rounded-xl bg-blue-700 px-6 py-3 text-white">
        Bắt đầu
      </Link>
    </View>
  );
}