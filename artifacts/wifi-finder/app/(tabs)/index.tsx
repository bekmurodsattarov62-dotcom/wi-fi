import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import type { WifiNetwork } from "@/utils/wifiManager";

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

  const wifiMgr = useRef<any>(null);

  useEffect(() => {
    if (isAndroid) {
      import("@/utils/wifiManager.android")
        .then((m) => {
          wifiMgr.current = m;
          doScan(m);
        })
        .catch(() => {
          setNetworks(DEMO_NETWORKS);
        });
    } else {
      setNetworks(DEMO_NETWORKS);
    }
  }, []);

  const doScan = useCallback(async (mgr?: any) => {
    const m = mgr || wifiMgr.current;
    if (!m) {
      setNetworks(DEMO_NETWORKS);
      return;
    }
    setScanning(true);
    setPermDenied(false);
    try {
      const granted = await m.requestPermissions();
      if (!granted) {
        setPermDenied(true);
        setNetworks(DEMO_NETWORKS);
        setScanning(false);
        return;
      }
      const list = await m.scanNetworks();
      setNetworks(list.length > 0 ? list : DEMO_NETWORKS);
    } catch {
      setNetworks(DEMO_NETWORKS);
    }
    setScanning(false);
  }, []);

  const handleStart = () => {
    if (!selected) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push({ pathname: "/testing", params: { ssid: selected.SSID } });
  };

  const innboxNets = networks.filter((n) =>
    n.SSID.toUpperCase().startsWith("INNBOX")
  );
  const otherNets = networks.filter(
    (n) => !n.SSID.toUpperCase().startsWith("INNBOX")
  );
  const sorted = [...innboxNets, ...otherNets];

  const signalBars = (level: number) => {
    if (level >= -55) return 4;
    if (level >= -65) return 3;
    if (level >= -75) return 2;
    return 1;
  };

  const isInnboxSelected =
    selected !== null && selected.SSID.toUpperCase().startsWith("INNBOX");

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Title */}
      <View style={styles.titleRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.primary + "25" }]}>
          <Feather name="wifi" size={26} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            WiFi Parol Topuvchi
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            10 parallel oqim · 8/9/10 xonali
          </Text>
        </View>
      </View>

      {/* Scan header */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Yaqin atrofidagi WiFi tarmoqlar
        </Text>
        <TouchableOpacity
          onPress={() => doScan()}
          style={[styles.scanBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          disabled={scanning}
        >
          {scanning ? (
            <ActivityIndicator size={13} color={colors.primary} />
          ) : (
            <Feather name="refresh-cw" size={13} color={colors.primary} />
          )}
          <Text style={[styles.scanBtnText, { color: colors.primary }]}>
            {scanning ? "Izlayapti..." : "Yangilash"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Permission warning */}
      {permDenied && (
        <View style={[styles.alert, { backgroundColor: colors.destructive + "15", borderColor: colors.destructive + "40" }]}>
          <Feather name="alert-circle" size={14} color={colors.destructive} />
          <Text style={[styles.alertText, { color: colors.destructive }]}>
            Joylashuv ruxsati kerak. Sozlamalardan ruxsat bering va qayta urinib ko'ring.
          </Text>
        </View>
      )}

      {/* Scanning spinner */}
      {scanning && (
        <View style={styles.scanningRow}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.scanningText, { color: colors.mutedForeground }]}>
            WiFi tarmoqlar izlanmoqda...
          </Text>
        </View>
      )}

      {/* INNBOX label */}
      {!scanning && innboxNets.length > 0 && (
        <Text style={[styles.foundLabel, { color: colors.mutedForeground }]}>
          {innboxNets.length} ta INNBOX tarmoq topildi
        </Text>
      )}

      {/* Network list */}
      {sorted.map((item) => {
        const isInnbox = item.SSID.toUpperCase().startsWith("INNBOX");
        const isSel = selected?.SSID === item.SSID;
        const bars = signalBars(item.level);

        return (
          <TouchableOpacity
            key={item.SSID}
            style={[
              styles.netItem,
              {
                backgroundColor: isSel ? colors.primary + "18" : colors.card,
                borderColor: isSel
                  ? colors.primary
                  : isInnbox
                  ? colors.primary + "35"
                  : colors.border,
              },
            ]}
            onPress={() => {
              setSelected(item);
              if (Platform.OS !== "web") Haptics.selectionAsync();
            }}
            activeOpacity={0.75}
          >
            <View style={styles.signalWrap}>
              {[1, 2, 3, 4].map((b) => (
                <View
                  key={b}
                  style={[
                    styles.bar,
                    { height: 4 + b * 3 },
                    {
                      backgroundColor:
                        b <= bars
                          ? isInnbox
                            ? colors.primary
                            : colors.mutedForeground
                          : colors.muted,
                    },
                  ]}
                />
              ))}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.netName,
                  { color: isSel ? colors.primary : colors.foreground },
                ]}
                numberOfLines={1}
              >
                {item.SSID}
              </Text>
              {isInnbox && (
                <Text style={[styles.netTag, { color: colors.primary }]}>
                  INNBOX — parol topilishi mumkin
                </Text>
              )}
            </View>
            {isSel ? (
              <View style={[styles.check, { backgroundColor: colors.primary }]}>
                <Feather name="check" size={13} color="#fff" />
              </View>
            ) : (
              <View style={[styles.emptyCheck, { borderColor: colors.border }]} />
            )}
          </TouchableOpacity>
        );
      })}

      {/* Password formula info */}
      {selected && (
        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.primary + "40" }]}>
          <Text style={[styles.infoTitle, { color: colors.primary }]}>
            Qidiruv formulasi
          </Text>
          {isInnboxSelected ? (
            <>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>
                INNBOX + 10 xonali son
              </Text>
              <Text style={[styles.infoEx, { color: colors.mutedForeground }]}>
                Masalan: INNBOX1234567890
              </Text>
              <Text style={[styles.infoCount, { color: colors.mutedForeground }]}>
                9 000 000 000 ta variant
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>
                1-bosqich: 10 xonali son (1000000000–9999999999)
              </Text>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>
                2-bosqich: 9 xonali son (100000000–999999999)
              </Text>
              <Text style={[styles.infoLine, { color: colors.foreground }]}>
                3-bosqich: 8 xonali son (10000000–99999999)
              </Text>
              <Text style={[styles.infoEx, { color: colors.mutedForeground }]}>
                Prefiks yo'q — raqam o'zi parol
              </Text>
            </>
          )}
        </View>
      )}

      {/* Start button */}
      <TouchableOpacity
        style={[
          styles.startBtn,
          { backgroundColor: selected ? colors.primary : colors.muted },
        ]}
        onPress={handleStart}
        activeOpacity={0.85}
        disabled={!selected}
      >
        <Feather name="play" size={20} color={selected ? "#fff" : colors.mutedForeground} />
        <Text style={[styles.startText, { color: selected ? "#fff" : colors.mutedForeground }]}>
          {selected ? `"${selected.SSID}" ni sindirish` : "Tarmoqni tanlang"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 10 },

  titleRow: {
    flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 8,
  },
  iconBox: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontFamily: "Inter_700Bold", fontSize: 20 },
  subtitle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },

  sectionRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  scanBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1,
  },
  scanBtnText: { fontFamily: "Inter_500Medium", fontSize: 12 },

  alert: {
    flexDirection: "row", gap: 8, padding: 12,
    borderRadius: 10, borderWidth: 1, alignItems: "flex-start",
  },
  alertText: { fontFamily: "Inter_400Regular", fontSize: 12, flex: 1 },

  scanningRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 16, justifyContent: "center",
  },
  scanningText: { fontFamily: "Inter_400Regular", fontSize: 13 },

  foundLabel: { fontFamily: "Inter_400Regular", fontSize: 12 },

  netItem: {
    flexDirection: "row", alignItems: "center", gap: 12,
    padding: 13, borderRadius: 13, borderWidth: 1.5,
  },
  signalWrap: { flexDirection: "row", alignItems: "flex-end", gap: 2, width: 22 },
  bar: { width: 4, borderRadius: 2 },
  netName: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  netTag: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  check: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  emptyCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },

  infoBox: { borderRadius: 13, borderWidth: 1.5, padding: 14, gap: 6 },
  infoTitle: { fontFamily: "Inter_700Bold", fontSize: 13, marginBottom: 2 },
  infoLine: { fontFamily: "Inter_500Medium", fontSize: 13 },
  infoEx: { fontFamily: "Inter_400Regular", fontSize: 12 },
  infoCount: { fontFamily: "Inter_400Regular", fontSize: 11 },

  startBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, padding: 18, borderRadius: 16, marginTop: 4,
  },
  startText: { fontFamily: "Inter_700Bold", fontSize: 16 },
});
