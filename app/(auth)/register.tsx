import { Link } from "expo-router";
import { Text, TextInput, View } from "react-native";

export default function RegisterScreen() {
  return (
    <View className="flex-1 justify-center bg-white px-6">
      <Text className="text-2xl font-bold text-slate-900">Tạo tài khoản</Text>
      <TextInput className="mt-6 rounded-xl border border-slate-300 px-4 py-3" placeholder="Họ và tên" />
      <TextInput className="mt-3 rounded-xl border border-slate-300 px-4 py-3" placeholder="Email" keyboardType="email-address" autoCapitalize="none" />
      <TextInput className="mt-3 rounded-xl border border-slate-300 px-4 py-3" placeholder="Mật khẩu" secureTextEntry />
      <Text className="mt-5 text-slate-500">Giao diện mẫu — chưa tạo tài khoản.</Text>
      <Link href="/(auth)/login" className="mt-6 text-blue-700">Quay lại đăng nhập</Link>
    </View>
  );
}