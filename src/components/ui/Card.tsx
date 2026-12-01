import type { PropsWithChildren } from "react";
import { View, type ViewProps } from "react-native";

export function Card({ children, className = "", ...props }: PropsWithChildren<ViewProps>) {
  return <View {...props} className={`rounded-3xl border border-border bg-white p-5 ${className}`}>{children}</View>;
}
