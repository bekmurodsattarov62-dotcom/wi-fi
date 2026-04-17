// Stub for non-Android platforms (web, iOS)
export interface WifiNetwork {
  SSID: string;
  level: number;
  capabilities?: string;
}

export const requestPermissions = async (): Promise<boolean> => false;

export const isWifiEnabled = async (): Promise<boolean> => false;

export const scanNetworks = async (): Promise<WifiNetwork[]> => [];

export const testPassword = async (
  _ssid: string,
  _password: string
): Promise<boolean> => false;

export const disconnect = async (): Promise<void> => {};
