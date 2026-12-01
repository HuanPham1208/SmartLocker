import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Input, ScreenContainer } from "@/components/ui";
import { useAuthStore } from "@/features/auth/authStore";

export default function ResetPasswordScreen() {
  const updatePassword = useAuthStore((state) => state.updatePassword);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleUpdate = async () => {
    setBusy(true); setError(null);
    try { await updatePassword(password); setDone(true); }
    catch (e) { setError(e instanceof Error ? e.message : "Không thể cập nhật mật khẩu."); }
    finally { setBusy(false); }
  };

  return (
    <ScreenContainer className="justify-center">
      <View className="gap-5">
        <Text className="text-3xl font-bold text-ink">Đặt mật khẩu mới</Text>
        <Input label="Mật khẩu mới" value={password} onChangeText={setPassword} secureTextEntry placeholder="Ít nhất 8 ký tự" />
        {error ? <Text accessibilityRole="alert" className="text-sm text-danger">{error}</Text> : null}
        {done ? <Text className="text-sm text-primary">Mật khẩu đã được cập nhật.</Text> : null}
        <Button title="Cập nhật mật khẩu" loading={busy} disabled={password.length < 8 || done} onPress={() => void handleUpdate()} />
      </View>
    </ScreenContainer>
  );
}
