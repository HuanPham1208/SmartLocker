import { Link } from "expo-router";
import { Text, TextInput, View } from "react-native";

export default function LoginScreen() {
  return (
    <View className="flex-1 justify-center bg-white px-6">
      <Text className="text-2xl font-bold text-slate-900">Đăng nhập</Text>
      <TextInput className="mt-6 rounded-xl border border-slate-300 px-4 py-3" placeholder="Email" keyboardType="email-address" autoCapitalize="none" />
      <TextInput className="mt-3 rounded-xl border border-slate-300 px-4 py-3" placeholder="Mật khẩu" secureTextEntry />
      <Text className="mt-5 text-slate-500">Giao diện mẫu — chưa kết nối xác thực.</Text>
      <Link href="/(auth)/register" className="mt-6 text-blue-700">Tạo tài khoản</Link>
    </View>
  );
}