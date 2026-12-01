import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Input, ScreenContainer } from "@/components/ui";
import { useAuthStore } from "@/features/auth/authStore";

export default function LoginScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const resetPassword = useAuthStore((state) => state.resetPassword);
  const authError = useAuthStore((state) => state.error);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setBusy(true); setError(null); setMessage(null);
    try { await signIn(email, password); }
    catch (e) { setError(e instanceof Error ? e.message : "Đăng nhập không thành công."); }
    finally { setBusy(false); }
  };
  const handleReset = async () => {
    setBusy(true); setError(null); setMessage(null);
    try { await resetPassword(email); setMessage("Nếu email đã đăng ký, bạn sẽ nhận được hướng dẫn khôi phục mật khẩu."); }
    catch (e) { setError(e instanceof Error ? e.message : "Không gửi được email khôi phục."); }
    finally { setBusy(false); }
  };

  return (
    <ScreenContainer scroll contentContainerClassName="flex-grow justify-center">
      <View className="mb-8">
        <Text className="text-sm font-semibold uppercase tracking-[3px] text-primary">SMARTLOCKER</Text>
        <Text className="mt-3 text-3xl font-bold text-ink">Chào mừng trở lại</Text>
        <Text className="mt-2 text-base leading-6 text-muted">Đăng nhập để tiếp tục quản lý giao nhận của bạn.</Text>
      </View>
      <View className="gap-5">
        <Input label="Email" value={email} onChangeText={setEmail} placeholder="ten@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Input label="Mật khẩu" value={password} onChangeText={setPassword} placeholder="Nhập mật khẩu" secureTextEntry autoComplete="password" />
        {error || authError ? <Text accessibilityRole="alert" className="text-sm text-danger">{error ?? authError}</Text> : null}
        {message ? <Text accessibilityRole="summary" className="text-sm text-primary">{message}</Text> : null}
        <Button title="Đăng nhập" onPress={() => void handleSignIn()} loading={busy} disabled={!email || !password} />
        <Button title="Quên mật khẩu? Gửi hướng dẫn qua email" variant="outline" onPress={() => void handleReset()} loading={busy} disabled={!email} />
      </View>
      <View className="mt-8 flex-row justify-center gap-1"><Text className="text-sm text-muted">Chưa có tài khoản?</Text><Link href="/(auth)/register" className="text-sm font-semibold text-primary">Đăng ký</Link></View>
    </ScreenContainer>
  );
}


