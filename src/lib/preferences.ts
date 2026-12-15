import { STORAGE_KEYS } from '../game/constants';

function read(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* storage unavailable: ignore */ }
}

export function parseHighScore(raw: string | null): number {
  if (raw === null || !/^\d+$/.test(raw)) return 0;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}
export const loadHighScore = () => parseHighScore(read(STORAGE_KEYS.highScore));
export const saveHighScore = (n: number) => write(STORAGE_KEYS.highScore, String(n));
export const loadMuted = () => read(STORAGE_KEYS.muted) === 'true';
export const saveMuted = (m: boolean) => write(STORAGE_KEYS.muted, String(m));
