import {
  COOLDOWN_MS, DURATION_MS, FIRST_SPAWN_MS, HIT_LOCK_MS, HOLE_COUNT, MAX_MULTIPLIER, MOLE_WEIGHT,
  POINTS, REPEAT_GUARD_MS, RETRACT_MS, RETRY_MAX_MS, RETRY_MIN_MS, RISE_MS, TIERS, type Tier,
} from './constants';

export type Rng = () => number;
export type Species = 'mole' | 'duck';
export type TargetStatus = 'rising' | 'exposed' | 'retracting' | 'cooldown';
export type ReactionKind = 'neutral' | 'laughing' | 'crying';
export type ReactionCause = 'none' | 'hit' | 'whiff' | 'escape';

export interface Target {
  id: number;
  hole: number;
  kind: Species;
  roundId: number;
  bornAt: number;
  exposeAt: number;
  expireAt: number;
  status: TargetStatus;
  resolution: 'none' | 'hit' | 'escape';
  retractEndAt: number;
  freeAt: number;
}

export interface Reaction {
  id: number;
  kind: ReactionKind;
  cause: ReactionCause;
  roundId: number;
  at: number;
}

export type GameEvent =
  | { type: 'pop'; hole: number }
  | { type: 'hit'; hole: number; points: number; combo: number; multiplier: number; visible: boolean }
  | { type: 'miss'; cause: 'whiff' | 'escape'; hole: number; visible: boolean }
  | { type: 'end' };

export interface Round {
  roundId: number;
  elapsed: number;
  over: boolean;
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  misses: number;
  targets: Target[];
  nextSpawnAt: number;
  nextTargetId: number;
  lastHole: number;
  lastAttempt: number[];
  reaction: Reaction;
  reactionCounter: number;
  /** bumps whenever targets or counters change, so views can skip redundant publishes */
  version: number;
  events: GameEvent[];
}

export const tierAt = (elapsed: number): Tier => {
  let tier = TIERS[0]!;
  for (const t of TIERS) if (elapsed >= t.from) tier = t;
  return tier;
};

export const multiplierFor = (combo: number): number =>
  Math.min(MAX_MULTIPLIER, 1 + Math.floor((combo - 1) / 3));

export const remainingSeconds = (elapsed: number): number =>
  Math.ceil(Math.max(0, DURATION_MS - elapsed) / 1000);

export const hitRate = (hits: number, misses: number): number | null =>
  hits + misses === 0 ? null : Math.round((100 * hits) / (hits + misses));

export function createRound(roundId: number, reactionCounter = 0): Round {
  return {
    roundId, elapsed: 0, over: false, score: 0, combo: 0, bestCombo: 0, hits: 0, misses: 0,
    targets: [], nextSpawnAt: FIRST_SPAWN_MS, nextTargetId: 1, lastHole: -1,
    lastAttempt: Array<number>(HOLE_COUNT).fill(-Infinity),
    reaction: { id: reactionCounter, kind: 'neutral', cause: 'none', roundId, at: 0 },
    reactionCounter, version: 0, events: [],
  };
}

const randInt = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

function emitReaction(s: Round, kind: ReactionKind, cause: ReactionCause, at: number): boolean {
  const r = s.reaction;
  // A hit owns the stage for HIT_LOCK_MS; misses inside that window still count, only the takeover is suppressed.
  if (kind === 'laughing' && r.kind === 'crying' && at - r.at < HIT_LOCK_MS) return false;
  s.reactionCounter += 1;
  s.reaction = { id: s.reactionCounter, kind, cause, roundId: s.roundId, at };
  return true;
}

function finish(s: Round) {
  s.elapsed = DURATION_MS;
  s.over = true;
  s.targets = []; // outstanding targets are cleared without penalty
  s.version++;
  s.events.push({ type: 'end' });
}

function trySpawn(s: Round, t: number, rng: Rng) {
  const tier = tierAt(t);
  if (t + RISE_MS + tier.expMin > DURATION_MS) {
    s.nextSpawnAt = Infinity; // not enough time left for a fair target
    return;
  }
  const retry = () => { s.nextSpawnAt = t + randInt(rng, RETRY_MIN_MS, RETRY_MAX_MS); };
  const active = s.targets.filter((x) => x.status !== 'cooldown').length;
  if (active >= tier.maxConcurrent) return retry();
  const occupied = new Set(s.targets.map((x) => x.hole));
  let eligible = Array.from({ length: HOLE_COUNT }, (_, i) => i).filter((i) => !occupied.has(i));
  const withoutLast = eligible.filter((i) => i !== s.lastHole);
  if (withoutLast.length > 0) eligible = withoutLast;
  if (eligible.length === 0) return retry();
  const hole = eligible[Math.min(eligible.length - 1, Math.floor(rng() * eligible.length))]!;
  const kind: Species = rng() < MOLE_WEIGHT ? 'mole' : 'duck';
  const exposure = randInt(rng, tier.expMin, tier.expMax);
  const exposeAt = t + RISE_MS;
  s.targets.push({
    id: s.nextTargetId++, hole, kind, roundId: s.roundId, bornAt: t, exposeAt,
    expireAt: exposeAt + exposure, status: 'rising', resolution: 'none', retractEndAt: 0, freeAt: 0,
  });
  s.lastHole = hole;
  s.nextSpawnAt = t + randInt(rng, tier.spawnMin, tier.spawnMax);
  s.version++;
  s.events.push({ type: 'pop', hole });
}

/** Advance the simulation to active time `to`. Deadline is processed first, then expiry, then at most one spawn. */
export function advance(s: Round, to: number, rng: Rng): void {
  if (s.over) return;
  const t = Math.min(Math.max(to, s.elapsed), DURATION_MS);
  if (t >= DURATION_MS) return finish(s);

  for (const tg of s.targets) {
    if (tg.status === 'rising' && t >= tg.exposeAt) { tg.status = 'exposed'; s.version++; }
    if (tg.status === 'exposed' && t >= tg.expireAt) {
      tg.status = 'retracting';
      tg.resolution = 'escape';
      tg.retractEndAt = tg.expireAt + RETRACT_MS;
      tg.freeAt = tg.retractEndAt + COOLDOWN_MS;
      s.misses++;
      s.combo = 0;
      const visible = emitReaction(s, 'laughing', 'escape', tg.expireAt);
      s.events.push({ type: 'miss', cause: 'escape', hole: tg.hole, visible });
      s.version++;
    }
    if (tg.status === 'retracting' && t >= tg.retractEndAt) { tg.status = 'cooldown'; s.version++; }
  }
  const before = s.targets.length;
  s.targets = s.targets.filter((tg) => !(tg.status === 'cooldown' && t >= tg.freeAt));
  if (s.targets.length !== before) s.version++;

  s.elapsed = t;
  if (t >= s.nextSpawnAt) trySpawn(s, t, rng);
}

export type AttemptResult = 'hit' | 'whiff' | 'ignored';

/** One validated hole attempt at active time `t`. Single scoring authority. */
export function attempt(s: Round, hole: number, t: number, rng: Rng): AttemptResult {
  advance(s, t, rng);
  if (s.over || hole < 0 || hole >= HOLE_COUNT || !Number.isInteger(hole)) return 'ignored';
  if (s.elapsed - (s.lastAttempt[hole] ?? -Infinity) < REPEAT_GUARD_MS) return 'ignored';
  s.lastAttempt[hole] = s.elapsed;
  const tg = s.targets.find((x) => x.hole === hole);

  if (tg && tg.status === 'exposed') {
    const combo = s.combo + 1;
    const multiplier = multiplierFor(combo);
    const points = POINTS[tg.kind] * multiplier;
    s.score += points;
    s.hits++;
    s.combo = combo;
    s.bestCombo = Math.max(s.bestCombo, combo);
    tg.status = 'retracting';
    tg.resolution = 'hit';
    tg.retractEndAt = s.elapsed + RETRACT_MS;
    tg.freeAt = tg.retractEndAt + COOLDOWN_MS;
    const visible = emitReaction(s, 'crying', 'hit', s.elapsed);
    s.events.push({ type: 'hit', hole, points, combo, multiplier, visible });
    s.version++;
    return 'hit';
  }
  if (tg && tg.status === 'retracting') return 'ignored'; // already-resolved target: no second hit or whiff

  s.misses++;
  s.combo = 0;
  const visible = emitReaction(s, 'laughing', 'whiff', s.elapsed);
  s.events.push({ type: 'miss', cause: 'whiff', hole, visible });
  s.version++;
  return 'whiff';
}
