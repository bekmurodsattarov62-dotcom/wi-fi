import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

export interface WifiNetwork {
  SSID: string;
  level: number;
}

const isAndroid = Platform.OS === "android";

const DEMO_NETWORKS: WifiNetwork[] = [
  { SSID: "INNBOX_Home1", level: -45 },
  { SSID: "INNBOX_G78B", level: -60 },
  { SSID: "UzTelecom_FREE", level: -71 },
  { SSID: "TP-Link_2024", level: -78 },
  { SSID: "INNBOX_Office", level: -55 },
];

export default function SetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [scanning, setScanning] = useState(false);
  const [permDenied, setPermDenied] = useState(false);
  const [selected, setSelected] = useState<WifiNetwork | null>(null);

  const wifiMgrRef = useRef<any>(null);

  const doScan = useCallback(async (mgr?: any) => {
    const m = mgr ?? wifiMgrRef.current;
    setScanning(true);
    if (!m || !isAndroid) {
      setNetworks(DEMO_NETWORKS);
      setScanning(false);
      return;
    }
    try {
      const list: WifiNetwork[] = await m.loadWifiList();
      const filtered = list
        .filter((n: WifiNetwork) => n.SSID && n.SSID.trim().length > 0)
        .sort((a: WifiNetwork, b: WifiNetwork) => b.level - a.level);
      setNetworks(filtered.length > 0 ? filtered : DEMO_NETWORKS);
    } catch {
      setNetworks(DEMO_NETWORKS);
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    if (!isAndroid) {
      setNetworks(DEMO_NETWORKS);
      return;
    }
    (async () => {
      setScanning(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setPermDenied(true);
        setNetworks(DEMO_NETWORKS);
        setScanning(false);
        return;
      }
      try {
        const WifiManager = (await import("react-native-wifi-reborn")).default;
        wifiMgrRef.current = WifiManager;
        await doScan(WifiManager);
      } catch {
        setNetworks(DEMO_NETWORKS);
        setScanning(false);
      }
    })();
  }, []);

  const signalBars = (level: number) => {
    if (level >= -55) return 4;
    if (level >= -65) return 3;
    if (level >= -75) return 2;
    return 1;
  };

  const innboxNets = networks.filter((n) => n.SSID.toUpperCase().startsWith("INNBOX"));
  const otherNets = networks.filter((n) => !n.SSID.toUpperCase().startsWith("INNBOX"));
  const sorted = [...innboxNets, ...otherNets];
  const isInnboxSelected = selected !== null && selected.SSID.toUpperCase().startsWith("INNBOX");

  const handleStart = () => {
    if (!selected) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/testing", params: { ssid: selected.SSID } });
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: bottomPad + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Title */}
      <View style={[styles.titleBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.titleMain, { color: colors.primary }]}>WiFi Parol Topuvchi</Text>
        <Text style={[styles.titleSub, { color: colors.mutedForeground }]}>10 parallel oqim  8/9/10 xonali</Text>
      </View>

      {/* Scan header */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Yaqin WiFi tarmoqlar
        </Text>
        <TouchableOpacity
          onPress={() => doScan()}
          style={[styles.scanBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          disabled={scanning}
        >
          {scanning
            ? <ActivityIndicator size={13} color={colors.primary} />
            : <Text style={[styles.scanBtnText, { color: colors.primary }]}>↻ Yangilash</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Permission denied */}
      {permDenied && (
        <View style={[styles.alert, { backgroundColor: colors.destructive + "18", borderColor: colors.destructive + "40" }]}>
          <Text style={[styles.alertText, { color: colors.destructive }]}>
            ⚠ Joylashuv ruxsati kerak. Sozlamalardan ruxsat bering.
          </Text>
        </View>
      )}

      {/* Demo notice */}
      {!isAndroid && (
        <View style={[styles.alert, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30" }]}>
          <Text style={[styles.alertText, { color: colors.primary }]}>
            ℹ Demo rejim. Haqiqiy skanerlash Android qurilmada ishlaydi.
          </Text>
        </View>
      )}

      {scanning && (
        <View style={styles.scanningRow}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.scanningText, { color: colors.mutedForeground }]}>Izlanmoqda...</Text>
        </View>
      )}

      {!scanning && innboxNets.length > 0 && (
        <Text style={[styles.foundLabel, { color: colors.mutedForeground }]}>
          {innboxNets.length} ta INNBOX topildi
        </Text>
      )}

      {/* Network list */}
      {sorted.map((item) => {
        const isInnbox = item.SSID.toUpperCase().startsWith("INNBOX");
        const isSel = selected?.SSID === item.SSID;
        const bars = signalBars(item.level);
        const barChars = ["_", "▂", "▄", "▆", "█"];

        return (
          <TouchableOpacity
            key={item.SSID}
            style={[
              styles.netItem,
              {
                backgroundColor: isSel ? colors.primary + "18" : colors.card,
                borderColor: isSel ? colors.primary : isInnbox ? colors.primary + "40" : colors.border,
              },
            ]}
            onPress={() => {
              setSelected(item);
              if (Platform.OS !== "web") Haptics.selectionAsync();
            }}
            activeOpacity={0.75}
          >
            <Text style={[styles.signal, { color: isInnbox ? colors.primary : colors.mutedForeground }]}>
              {barChars[bars]}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.netName, { color: isSel ? colors.primary : colors.foreground }]} numberOfLines={1}>
                {item.SSID}
              </Text>
              {isInnbox && (
                <Text style={[styles.netTag, { color: colors.primary }]}>INNBOX - parol topilishi mumkin</Text>
              )}
            </View>
            <Text style={[styles.checkbox, { color: isSel ? colors.primary : colors.border }]}>
              {isSel ? "✓" : "○"}
            </Text>
          </TouchableOpacity>
        );
      })}

      {/* Info box */}
      {selected && (
        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.primary + "40" }]}>
          <Text style={[styles.infoTitle, { color: colors.primary }]}>Qidiruv formulasi</Text>
          {isInnboxSelected ? (
            <>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>INNBOX + 10 raqam</Text>
              <Text style={[styles.infoEx, { color: colors.mutedForeground }]}>Masalan: INNBOX1234567890</Text>
              <Text style={[styles.infoCount, { color: colors.mutedForeground }]}>9 mlrd variant</Text>
            </>
          ) : (
            <>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>1: 10 raqamli (1B-9.9B)</Text>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>2: 9 raqamli (100M-999M)</Text>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>3: 8 raqamli (10M-99M)</Text>
            </>
          )}
        </View>
      )}

      {/* Start */}
      <TouchableOpacity
        style={[styles.startBtn, { backgroundColor: selected ? colors.primary : colors.muted }]}
        onPress={handleStart}
        activeOpacity={0.85}
        disabled={!selected}
      >
        <Text style={[styles.startText, { color: selected ? "#fff" : colors.mutedForeground }]}>
          {selected ? `▶  "${selected.SSID}" ni sindirish` : "Tarmoqni tanlang"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 10 },

  titleBox: {
    borderRadius: 14, borderWidth: 1, padding: 16, gap: 4, alignItems: "center",
  },
  titleMain: { fontFamily: "Inter_700Bold", fontSize: 22 },
  titleSub: { fontFamily: "Inter_400Regular", fontSize: 13 },

  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  scanBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1,
    minWidth: 90, alignItems: "center", justifyContent: "center",
  },
  scanBtnText: { fontFamily: "Inter_500Medium", fontSize: 13 },

  alert: { borderRadius: 10, borderWidth: 1, padding: 12 },
  alertText: { fontFamily: "Inter_400Regular", fontSize: 13 },

  scanningRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, justifyContent: "center" },
  scanningText: { fontFamily: "Inter_400Regular", fontSize: 13 },

  foundLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },

  netItem: {
    flexDirection: "row", alignItems: "center", gap: 12,
    padding: 13, borderRadius: 13, borderWidth: 1.5,
  },
  signal: { fontFamily: "Inter_700Bold", fontSize: 18, width: 18, textAlign: "center" },
  netName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  netTag: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  checkbox: { fontFamily: "Inter_700Bold", fontSize: 20 },

  infoBox: { borderRadius: 13, borderWidth: 1.5, padding: 14, gap: 6 },
  infoTitle: { fontFamily: "Inter_700Bold", fontSize: 13, marginBottom: 2 },
  infoLine: { fontFamily: "Inter_500Medium", fontSize: 13 },
  infoEx: { fontFamily: "Inter_400Regular", fontSize: 12 },
  infoCount: { fontFamily: "Inter_400Regular", fontSize: 11 },

  startBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    padding: 18, borderRadius: 16, marginTop: 4,
  },
  startText: { fontFamily: "Inter_700Bold", fontSize: 16 },
});
