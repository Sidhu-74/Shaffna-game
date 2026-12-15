import { describe, expect, it } from 'vitest';
import { advance, attempt, createRound, multiplierFor, tierAt, type Rng, type Round } from '../src/game/rules';
import { DURATION_MS } from '../src/game/constants';

const seq = (...v: number[]): Rng => { let i = 0; return () => v[i++ % v.length]!; };
const fixed: Rng = () => 0; // mole, shortest delays, first eligible hole

function withTarget(rng: Rng = fixed): { s: Round; id: number } {
  const s = createRound(1);
  advance(s, 400, rng);
  const t = s.targets[0]!;
  advance(s, t.exposeAt, rng);
  return { s, id: t.id };
}

describe('rules', () => {
  it('first target spawns at 400ms, rising then exposed after 150ms', () => {
    const s = createRound(1);
    advance(s, 399, fixed);
    expect(s.targets).toHaveLength(0);
    advance(s, 400, fixed);
    expect(s.targets[0]?.status).toBe('rising');
    advance(s, 550, fixed);
    expect(s.targets[0]?.status).toBe('exposed');
  });

  it('hit awards exactly once and double tap is ignored', () => {
    const { s } = withTarget();
    const hole = s.targets[0]!.hole;
    expect(attempt(s, hole, s.elapsed + 10, fixed)).toBe('hit');
    expect(attempt(s, hole, s.elapsed + 100, fixed)).toBe('ignored');
    expect(s.score).toBe(100);
    expect(s.hits).toBe(1);
    expect(s.reaction.kind).toBe('crying');
  });

  it('whiff on empty hole counts a miss and laughs', () => {
    const { s } = withTarget();
    const other = (s.targets[0]!.hole + 1) % 9;
    expect(attempt(s, other, s.elapsed + 5, fixed)).toBe('whiff');
    expect(s.misses).toBe(1);
    expect(s.combo).toBe(0);
    expect(s.reaction.kind).toBe('laughing');
  });

  it('tapping a rising target is a whiff', () => {
    const s = createRound(1);
    advance(s, 400, fixed);
    expect(attempt(s, s.targets[0]!.hole, 450, fixed)).toBe('whiff');
  });

  it('escape records exactly one miss and later tap on the same retracting target is ignored', () => {
    const { s } = withTarget();
    const tg = s.targets[0]!;
    advance(s, tg.expireAt + 1, fixed);
    expect(s.misses).toBe(1);
    expect(attempt(s, tg.hole, tg.expireAt + 20, fixed)).toBe('ignored');
    advance(s, tg.expireAt + 500, fixed);
    expect(s.misses).toBe(1);
  });

  it('combo multipliers: 4th hit x2, 7th hit x3', () => {
    expect([1, 3, 4, 6, 7, 12].map(multiplierFor)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it('score example: mole 100 + duck 150 + mole 100 + duck 300 = 650', () => {
    const s = createRound(1);
    // emulate by direct hits using targets of chosen species
    const kinds = ['mole', 'duck', 'mole', 'duck'] as const;
    let t = 0;
    for (const kind of kinds) {
      t += 2000;
      s.targets = [{ id: s.nextTargetId++, hole: 4, kind, roundId: 1, bornAt: t, exposeAt: t, expireAt: t + 5000, status: 'exposed', resolution: 'none', retractEndAt: 0, freeAt: 0 }];
      s.nextSpawnAt = Infinity;
      expect(attempt(s, 4, t + 1, fixed)).toBe('hit');
    }
    expect(s.score).toBe(650);
    expect(s.bestCombo).toBe(4);
  });

  it('tier boundaries and concurrency', () => {
    expect(tierAt(9999).name).toBe('Warmup');
    expect(tierAt(10000).name).toBe('Building');
    expect(tierAt(20000).maxConcurrent).toBe(3);
  });

  it('deadline: no scoring at or after 30000, targets cleared with no penalty', () => {
    const s = createRound(1);
    s.targets = [{ id: 1, hole: 2, kind: 'mole', roundId: 1, bornAt: 29000, exposeAt: 29150, expireAt: 31000, status: 'exposed', resolution: 'none', retractEndAt: 0, freeAt: 0 }];
    s.nextSpawnAt = Infinity;
    s.elapsed = 29000;
    expect(attempt(s, 2, DURATION_MS - 1, fixed)).toBe('hit');
    const s2 = createRound(1);
    s2.targets = [{ id: 1, hole: 2, kind: 'mole', roundId: 1, bornAt: 29000, exposeAt: 29150, expireAt: 31000, status: 'exposed', resolution: 'none', retractEndAt: 0, freeAt: 0 }];
    expect(attempt(s2, 2, DURATION_MS, fixed)).toBe('ignored');
    expect(s2.over).toBe(true);
    expect(s2.misses).toBe(0);
    expect(s2.targets).toHaveLength(0);
  });

  it('a miss inside the hit lock counts but does not steal the stage', () => {
    const { s } = withTarget();
    const hole = s.targets[0]!.hole;
    attempt(s, hole, s.elapsed + 1, fixed);
    attempt(s, (hole + 1) % 9, s.elapsed + 50, fixed);
    expect(s.misses).toBe(1);
    expect(s.reaction.kind).toBe('crying');
  });

  it('never exceeds tier concurrency, never reuses an occupied hole, both species appear', () => {
    let seed = 1;
    const rng: Rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const s = createRound(1);
    const kinds = new Set<string>();
    for (let t = 0; t < DURATION_MS; t += 16) {
      advance(s, t, rng);
      const live = s.targets.filter((x) => x.status !== 'cooldown');
      expect(live.length).toBeLessThanOrEqual(tierAt(t).maxConcurrent);
      expect(new Set(s.targets.map((x) => x.hole)).size).toBe(s.targets.length);
      s.targets.forEach((x) => kinds.add(x.kind));
    }
    expect(kinds).toEqual(new Set(['mole', 'duck']));
  });

  it('simulation is independent of frame rate', () => {
    const run = (step: number) => {
      let seed = 3;
      const rng: Rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const s = createRound(1);
      for (let t = 0; t <= DURATION_MS; t += step) advance(s, t, rng);
      return s.misses;
    };
    expect(run(4)).toBe(run(16));
  });

  it('seq rng helper is deterministic', () => {
    const r = seq(0.1, 0.9);
    expect([r(), r(), r()]).toEqual([0.1, 0.9, 0.1]);
  });
});
