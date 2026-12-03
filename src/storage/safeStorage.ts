/** localStorage access that never throws (private mode, disabled storage, quota, bad JSON). */

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function isStorageAvailable(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    const probe = '__cc-quiz-probe__';
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readJson<T = unknown>(key: string): T | null {
  try {
    const raw = getStorage()?.getItem(key);
    return raw == null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    getStorage()?.removeItem(key);
  } catch {
    // ignore
  }
}

export const STORAGE_KEYS = {
  leaderboard: 'cc-quiz:leaderboard:v1',
  nickname: 'cc-quiz:nickname:v1',
  theme: 'cc-quiz:theme:v1',
} as const;
