import type { PropsWithChildren } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenContainerProps = PropsWithChildren<{
  scroll?: boolean;
  className?: string;
  contentContainerClassName?: string;
}>;

export function ScreenContainer({ children, scroll = false, className = "", contentContainerClassName = "" }: ScreenContainerProps) {
  const content = scroll ? (
    <ScrollView className="flex-1" contentContainerClassName={`flex-grow px-6 py-6 ${contentContainerClassName}`} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : <View className={`flex-1 px-6 py-6 ${className}`}>{children}</View>;

  return <SafeAreaView className="flex-1 bg-canvas">{content}</SafeAreaView>;
}
