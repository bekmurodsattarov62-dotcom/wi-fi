import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export type ErrorFallbackProps = {
  error: Error;
  resetError: () => void;
};

export function ErrorFallback({ error, resetError }: ErrorFallbackProps) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.icon, { color: colors.destructive }]}>⚠</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Xatolik yuz berdi
        </Text>
        <Text style={[styles.message, { color: colors.mutedForeground }]}>
          {error.message}
        </Text>
        <Pressable
          onPress={resetError}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={[styles.buttonText, { color: "#fff" }]}>
            Qayta urinish
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: {
    alignItems: "center",
    gap: 16,
    maxWidth: 400,
    width: "100%",
  },
  icon: { fontSize: 48 },
  title: { fontSize: 22, fontWeight: "700", textAlign: "center" },
  message: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 180,
  },
  buttonText: { fontWeight: "700", textAlign: "center", fontSize: 15 },
});
