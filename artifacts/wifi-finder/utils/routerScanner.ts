export interface RouterInfo {
  ip: string;
  brand?: string;
}

export interface LoginResult {
  success: boolean;
  user: string;
  pass: string;
  sessionCookie?: string;
  html?: string;
}

export interface WifiConfig {
  ssid?: string;
  password?: string;
  encryption?: string;
  raw?: string;
}

export const CANDIDATE_IPS = [
  "192.168.1.1",
  "192.168.100.1",
  "192.168.0.1",
  "10.0.0.1",
  "10.10.10.1",
  "192.168.10.1",
  "192.168.2.1",
];

export const CREDENTIALS = [
  { user: "admin", pass: "admin" },
  { user: "admin", pass: "password" },
  { user: "admin", pass: "" },
  { user: "admin", pass: "123456" },
  { user: "admin", pass: "1234" },
  { user: "admin", pass: "12345" },
  { user: "admin", pass: "Admin@1234" },
  { user: "user", pass: "user" },
  { user: "root", pass: "root" },
  { user: "root", pass: "admin" },
];

const TIMEOUT_MS = 4000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms)
    ),
  ]);
}

export async function pingRouter(ip: string): Promise<boolean> {
  try {
    const res = await withTimeout(
      fetch(`http://${ip}/`, { method: "GET" }),
      TIMEOUT_MS
    );
    return res.status < 600;
  } catch {
    return false;
  }
}

async function tryBasicAuth(
  ip: string,
  user: string,
  pass: string
): Promise<{ ok: boolean; html: string; cookie: string }> {
  try {
    const creds = btoa(`${user}:${pass}`);
    const res = await withTimeout(
      fetch(`http://${ip}/`, {
        method: "GET",
        headers: { Authorization: `Basic ${creds}` },
      }),
      TIMEOUT_MS
    );
    const html = await res.text();
    const cookie = res.headers.get("set-cookie") || "";
    return { ok: res.ok && res.status === 200, html, cookie };
  } catch {
    return { ok: false, html: "", cookie: "" };
  }
}

async function tryFormLogin(
  ip: string,
  user: string,
  pass: string
): Promise<{ ok: boolean; html: string; cookie: string }> {
  const loginPaths = [
    "/login.cgi",
    "/cgi-bin/login.cgi",
    "/login",
    "/cgi-bin/luci",
    "/admin/login",
    "/goform/login",
  ];

  for (const path of loginPaths) {
    try {
      const body = new URLSearchParams({
        username: user,
        password: pass,
        user: user,
        pass: pass,
        loginPwd: pass,
        loginName: user,
      }).toString();

      const res = await withTimeout(
        fetch(`http://${ip}${path}`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        }),
        TIMEOUT_MS
      );
      const html = await res.text();
      const cookie = res.headers.get("set-cookie") || "";
      if (res.ok && !html.includes("password") && html.length > 200) {
        return { ok: true, html, cookie };
      }
    } catch {
      continue;
    }
  }
  return { ok: false, html: "", cookie: "" };
}

async function fetchPage(
  ip: string,
  path: string,
  user: string,
  pass: string,
  cookie?: string
): Promise<string> {
  try {
    const headers: Record<string, string> = {};
    if (cookie) headers["Cookie"] = cookie;
    const creds = btoa(`${user}:${pass}`);
    headers["Authorization"] = `Basic ${creds}`;

    const res = await withTimeout(
      fetch(`http://${ip}${path}`, { method: "GET", headers }),
      TIMEOUT_MS
    );
    return await res.text();
  } catch {
    return "";
  }
}

export function extractWifiInfo(html: string): WifiConfig {
  if (!html) return {};
  const result: WifiConfig = {};

  const passwordPatterns = [
    /(?:wpa_?psk|wifi_?pass(?:word)?|key_?passphrase|wpa_?key|security_?key|passphrase|password)['":\s=]+['"]?([A-Za-z0-9@!#$%^&*_\-]{6,63})['"]?/gi,
    /name=['"](?:Password|wpa_psk|key|passphrase)['"]\s+(?:type=['"](?:password|text)['"])?\s+(?:value=['"]([^'"]+)['"])/gi,
    /value=['"]([A-Za-z0-9@!#$%^&*_\-]{6,63})['"]/gi,
    /"(?:key|pass|password|wpa_psk|passphrase)"\s*:\s*"([^"]{6,63})"/gi,
  ];

  for (const pattern of passwordPatterns) {
    pattern.lastIndex = 0;
    const match = pattern.exec(html);
    if (match && match[1] && match[1].length >= 6) {
      result.password = match[1];
      break;
    }
  }

  const ssidPatterns = [
    /(?:ssid|wifi_?name|network_?name)['":\s=]+['"]?([^\s'"<>]{1,32})['"]?/gi,
    /name=['"](?:ssid|SSID)['"]\s+value=['"]([^'"]+)['"]/gi,
    /"(?:ssid|SSID|wifi_ssid)"\s*:\s*"([^"]+)"/gi,
  ];

  for (const pat of ssidPatterns) {
    pat.lastIndex = 0;
    const match = pat.exec(html);
    if (match && match[1]) {
      result.ssid = match[1];
      break;
    }
  }

  result.raw = html.substring(0, 500);
  return result;
}

export async function tryLogin(
  ip: string,
  user: string,
  pass: string
): Promise<LoginResult> {
  const basic = await tryBasicAuth(ip, user, pass);
  if (basic.ok) {
    return {
      success: true,
      user,
      pass,
      sessionCookie: basic.cookie,
      html: basic.html,
    };
  }

  const form = await tryFormLogin(ip, user, pass);
  if (form.ok) {
    return {
      success: true,
      user,
      pass,
      sessionCookie: form.cookie,
      html: form.html,
    };
  }

  return { success: false, user, pass };
}

export const WIFI_PATHS = [
  "/cgi-bin/wireless.cgi",
  "/wireless.html",
  "/wifi.html",
  "/wlan.html",
  "/goform/WifiBasicSet",
  "/api/v1/wifi",
  "/api/wifi",
  "/cgi-bin/luci/admin/network/wireless",
  "/admin/network/wireless",
  "/network/wireless",
  "/settings/wifi",
  "/cgi-bin/wifi_cfg.cgi",
  "/wifi_cfg.htm",
];

export async function fetchWifiConfig(
  ip: string,
  user: string,
  pass: string,
  cookie?: string
): Promise<WifiConfig> {
  for (const path of WIFI_PATHS) {
    const html = await fetchPage(ip, path, user, pass, cookie);
    if (html.length > 100) {
      const info = extractWifiInfo(html);
      if (info.password) return info;
    }
  }
  return {};
}
