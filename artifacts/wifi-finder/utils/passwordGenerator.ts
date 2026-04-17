export interface PasswordEntry {
  password: string;
  stage: 1 | 2 | 3;
  digits: 8 | 9 | 10;
  index: number;
}

export function generatePasswords(
  ssid: string,
  limit?: number
): PasswordEntry[] {
  const isInnbox = ssid.toUpperCase().startsWith("INNBOX");
  const entries: PasswordEntry[] = [];
  let idx = 0;

  if (isInnbox) {
    for (
      let n = 1_000_000_000;
      n <= 9_999_999_999;
      n++
    ) {
      entries.push({
        password: `INNBOX${n}`,
        stage: 1,
        digits: 10,
        index: idx++,
      });
      if (limit && idx >= limit) return entries;
    }
  } else {
    for (let n = 1_000_000_000; n <= 9_999_999_999; n++) {
      entries.push({ password: String(n), stage: 1, digits: 10, index: idx++ });
      if (limit && idx >= limit) return entries;
    }
    for (let n = 100_000_000; n <= 999_999_999; n++) {
      entries.push({ password: String(n), stage: 2, digits: 9, index: idx++ });
      if (limit && idx >= limit) return entries;
    }
    for (let n = 10_000_000; n <= 99_999_999; n++) {
      entries.push({ password: String(n), stage: 3, digits: 8, index: idx++ });
      if (limit && idx >= limit) return entries;
    }
  }

  return entries;
}

export function totalPasswordCount(ssid: string): number {
  const isInnbox = ssid.toUpperCase().startsWith("INNBOX");
  if (isInnbox) return 9_000_000_000;
  return 9_000_000_000 + 900_000_000 + 90_000_000;
}

export function stageName(stage: 1 | 2 | 3, digits: 8 | 9 | 10): string {
  return `${stage}-Bosqich (${digits} xonali)`;
}

export function formatTime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} daqiqa`;
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    return `${h}s ${m}d`;
  }
  const d = Math.floor(seconds / 86400);
  return `${d} kun`;
}
