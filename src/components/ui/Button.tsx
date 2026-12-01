import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "outline";
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
};

const styles = {
  primary: "bg-primary",
  secondary: "bg-accent",
  outline: "border border-border bg-white",
} as const;

const textStyles = {
  primary: "text-white",
  secondary: "text-ink",
  outline: "text-primary",
} as const;

export function Button({ title, onPress, variant = "primary", disabled, loading, leftIcon }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      disabled={disabled || loading}
      onPress={onPress}
      className={`min-h-14 flex-row items-center justify-center gap-2 rounded-2xl px-5 ${styles[variant]} ${disabled ? "opacity-50" : "active:opacity-80"}`}
    >
      {loading ? <ActivityIndicator color={variant === "primary" ? "#FFFFFF" : "#145C55"} /> : leftIcon}
      {!loading && <Text className={`text-base font-semibold ${textStyles[variant]}`}>{title}</Text>}
    </Pressable>
  );
}
