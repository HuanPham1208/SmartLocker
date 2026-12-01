import { Text, View } from "react-native";

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <View className="items-center gap-2 rounded-3xl bg-white px-6 py-8">
      <Text className="text-center text-lg font-semibold text-ink">{title}</Text>
      {description ? <Text className="text-center text-sm leading-5 text-muted">{description}</Text> : null}
    </View>
  );
}
