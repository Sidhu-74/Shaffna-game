// All tuning constants live here (see prompts/GAME-MECHANICS.md).
export const DURATION_MS = 30_000;
export const HOLE_COUNT = 9;
export const RISE_MS = 150;
export const RETRACT_MS = 140;
export const COOLDOWN_MS = 120;
export const FIRST_SPAWN_MS = 400;
export const REPEAT_GUARD_MS = 80;
export const HIT_LOCK_MS = 180;
export const RETRY_MIN_MS = 80;
export const RETRY_MAX_MS = 120;
export const MOLE_WEIGHT = 0.65;
export const POINTS = { mole: 100, duck: 150 } as const;
export const MAX_MULTIPLIER = 3;

export interface Tier {
  name: string;
  from: number;
  spawnMin: number;
  spawnMax: number;
  expMin: number;
  expMax: number;
  maxConcurrent: number;
}

export const TIERS: readonly Tier[] = [
  { name: 'Warmup', from: 0, spawnMin: 650, spawnMax: 900, expMin: 960, expMax: 1150, maxConcurrent: 1 },
  { name: 'Building', from: 10_000, spawnMin: 470, spawnMax: 700, expMin: 740, expMax: 920, maxConcurrent: 2 },
  { name: 'Final rush', from: 20_000, spawnMin: 330, spawnMax: 530, expMin: 550, expMax: 720, maxConcurrent: 3 },
];

export const STORAGE_KEYS = {
  highScore: 'whack-that-person:high-score:v1',
  muted: 'whack-that-person:muted:v1',
} as const;
