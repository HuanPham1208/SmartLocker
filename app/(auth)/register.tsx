import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Input, ScreenContainer } from "@/components/ui";
import { useAuthStore } from "@/features/auth/authStore";

export default function RegisterScreen() {
  const signUp = useAuthStore((state) => state.signUp);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSignUp = async () => {
    setBusy(true); setError(null); setMessage(null);
    try {
      const needsConfirmation = await signUp(email, password, fullName, username);
      if (needsConfirmation) setMessage("Hãy kiểm tra email để xác nhận tài khoản trước khi đăng nhập.");
    } catch (e) { setError(e instanceof Error ? e.message : "Đăng ký không thành công."); }
    finally { setBusy(false); }
  };

  return (
    <ScreenContainer scroll contentContainerClassName="flex-grow justify-center">
      <View className="mb-8">
        <Text className="text-sm font-semibold uppercase tracking-[3px] text-primary">SMARTLOCKER</Text>
        <Text className="mt-3 text-3xl font-bold text-ink">Tạo tài khoản</Text>
        <Text className="mt-2 text-base leading-6 text-muted">Tài khoản mới được cấp vai trò Người dùng.</Text>
      </View>
      <View className="gap-5">
        <Input label="Họ và tên" value={fullName} onChangeText={setFullName} placeholder="Nhập họ và tên" autoComplete="name" />
        <Input label="Tên đăng nhập" value={username} onChangeText={setUsername} placeholder="Tên đăng nhập" autoCapitalize="none" />
        <Input label="Email" value={email} onChangeText={setEmail} placeholder="ten@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Input label="Mật khẩu" value={password} onChangeText={setPassword} placeholder="Tạo mật khẩu" secureTextEntry autoComplete="new-password" />
        {error ? <Text accessibilityRole="alert" className="text-sm text-danger">{error}</Text> : null}
        {message ? <Text accessibilityRole="summary" className="text-sm text-primary">{message}</Text> : null}
        <Button title="Tạo tài khoản" onPress={() => void handleSignUp()} loading={busy} disabled={!fullName || !username || !email || password.length < 8} />
      </View>
      <View className="mt-8 flex-row justify-center gap-1"><Text className="text-sm text-muted">Đã có tài khoản?</Text><Link href="/(auth)/login" className="text-sm font-semibold text-primary">Đăng nhập</Link></View>
    </ScreenContainer>
  );
}
