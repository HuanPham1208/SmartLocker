import { useState } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

type InputProps = TextInputProps & { label: string; error?: string };

export function Input({ label, error, onFocus, onBlur, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-ink">{label}</Text>
      <TextInput
        {...props}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        placeholderTextColor="#82918B"
        className={`min-h-14 rounded-2xl border bg-white px-4 text-base text-ink ${error ? "border-danger" : focused ? "border-primary" : "border-border"}`}
      />
      {error ? <Text accessibilityRole="alert" className="text-sm text-danger">{error}</Text> : null}
    </View>
  );
}
