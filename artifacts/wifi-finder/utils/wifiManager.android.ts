import * as Location from "expo-location";
import WifiManager from "react-native-wifi-reborn";

export interface WifiNetwork {
  SSID: string;
  level: number;
  capabilities?: string;
}

export const requestPermissions = async (): Promise<boolean> => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
};

export const isWifiEnabled = async (): Promise<boolean> => {
  try {
    return await WifiManager.isEnabled();
  } catch {
    return false;
  }
};

export const scanNetworks = async (): Promise<WifiNetwork[]> => {
  try {
    const list = await WifiManager.loadWifiList();
    return (list as WifiNetwork[])
      .filter((n) => n.SSID && n.SSID.trim().length > 0)
      .sort((a, b) => b.level - a.level);
  } catch {
    return [];
  }
};

export const testPassword = async (
  ssid: string,
  password: string
): Promise<boolean> => {
  try {
    await WifiManager.connectToProtectedSSID(ssid, password, false, false);
    await new Promise((r) => setTimeout(r, 4000));
    const current = await WifiManager.getCurrentWifiSSID();
    const clean =
      typeof current === "string" ? current.replace(/^"|"$/g, "") : "";
    return clean === ssid;
  } catch {
    return false;
  }
};

export const disconnect = async (): Promise<void> => {
  try {
    await WifiManager.disconnect();
  } catch {}
};
