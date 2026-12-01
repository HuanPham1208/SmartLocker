import { ActivityIndicator, Text, View } from "react-native";

export function Loading({ label = "Đang tải..." }: { label?: string }) {
  return (
    <View accessibilityRole="progressbar" className="items-center justify-center gap-3 py-8">
      <ActivityIndicator size="large" color="#145C55" />
      <Text className="text-sm text-muted">{label}</Text>
    </View>
  );
}
