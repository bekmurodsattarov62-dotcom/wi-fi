import * as Clipboard from "expo-clipboard";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

export default function SuccessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { password, ssid, triedCount } = useLocalSearchParams<{
    password: string;
    ssid: string;
    triedCount: string;
  }>();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(password);
    setCopied(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: topPad + 24,
          paddingBottom: bottomPad + 24,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: "#22C55E20" }]}>
        <View style={[styles.iconInner, { backgroundColor: "#22C55E30" }]}>
          <Feather name="check" size={52} color="#22C55E" />
        </View>
      </View>

      <Text style={[styles.title, { color: "#22C55E" }]}>Parol Topildi!</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        {triedCount} ta urinishdan keyin
      </Text>

      <View style={[styles.wifiRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="wifi" size={16} color={colors.primary} />
        <Text style={[styles.wifiName, { color: colors.foreground }]}>{ssid}</Text>
      </View>

      <View style={[styles.passwordBox, { backgroundColor: "#22C55E15", borderColor: "#22C55E50" }]}>
        <Text style={[styles.passwordLabel, { color: colors.mutedForeground }]}>WiFi Paroli</Text>
        <Text style={[styles.password, { color: "#22C55E" }]} selectable>
          {password}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.copyBtn,
          {
            backgroundColor: copied ? "#22C55E" : colors.primary,
          },
        ]}
        onPress={handleCopy}
        activeOpacity={0.85}
      >
        <Feather
          name={copied ? "check" : "copy"}
          size={20}
          color={colors.primaryForeground}
        />
        <Text style={[styles.copyBtnText, { color: colors.primaryForeground }]}>
          {copied ? "Nusxalandi!" : "Parolni Nusxalash"}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.instruction, { color: colors.mutedForeground }]}>
        Yuqoridagi parolni nusxalab, WiFi sozlamalarida kiriting.
      </Text>

      <TouchableOpacity
        style={[styles.backBtn, { borderColor: colors.border }]}
        onPress={() => router.replace("/")}
        activeOpacity={0.75}
      >
        <Text style={[styles.backBtnText, { color: colors.mutedForeground }]}>
          Bosh sahifaga qaytish
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 16,
  },
  iconWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  iconInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: "Inter_700Bold", fontSize: 32 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 15, marginTop: -8 },

  wifiRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  wifiName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },

  passwordBox: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 2,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  passwordLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },
  password: { fontFamily: "Inter_700Bold", fontSize: 28, textAlign: "center" },

  copyBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
  },
  copyBtnText: { fontFamily: "Inter_700Bold", fontSize: 16 },
  instruction: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center" },

  backBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  backBtnText: { fontFamily: "Inter_500Medium", fontSize: 14 },
});
