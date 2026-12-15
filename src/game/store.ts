import { create } from 'zustand';
import gsap from 'gsap';
import { audio } from '../audio/AudioManager';
import { loadHighScore, loadMuted, saveHighScore, saveMuted } from '../lib/preferences';
import { advance, attempt, createRound, multiplierFor, remainingSeconds, tierAt, type GameEvent, type Reaction, type Round, type Target } from './rules';
import { DURATION_MS } from './constants';

export type Phase = 'loading' | 'ready' | 'running' | 'paused' | 'over' | 'error';
export interface Fx { id: number; kind: 'hit' | 'whiff' }

export interface GameView {
  phase: Phase;
  error: string | null;
  roundId: number;
  seconds: number;
  score: number;
  combo: number;
  multiplier: number;
  bestCombo: number;
  hits: number;
  misses: number;
  highScore: number;
  newHigh: boolean;
  tierName: string;
  targets: Target[];
  reaction: Reaction;
  fx: (Fx | null)[];
  muted: boolean;
}

interface Actions {
  assetsReady(): void;
  assetsFailed(message: string): void;
  start(): void;
  togglePause(): void;
  pause(): void;
  restart(): void;
  toggleMute(): void;
  tick(now: number): void;
  hole(index: number): void;
}

const rng = () => Math.random();
let round: Round = createRound(0);
let anchor = 0;
let reactionCounter = 0;
let roundCounter = 0;
let bestAtStart = 0;
let published = { version: -1, seconds: -1, over: false };
let fxId = 0;

const view = (partial: Partial<GameView> = {}): GameView => ({
  phase: 'loading', error: null, roundId: 0, seconds: 30, score: 0, combo: 0, multiplier: 1, bestCombo: 0, hits: 0,
  misses: 0, highScore: loadHighScore(), newHigh: false, tierName: 'Warmup', targets: [], reaction: round.reaction,
  fx: Array(9).fill(null), muted: loadMuted(), ...partial,
});

export const useGame = create<GameView & Actions>((set, get) => {
  audio.setMuted(loadMuted());

  const publish = (extra: Partial<GameView> = {}) => {
    const r = round;
    const hs = Math.max(get().highScore, r.score);
    if (hs > get().highScore) saveHighScore(hs);
    published = { version: r.version, seconds: remainingSeconds(r.elapsed), over: r.over };
    set({
      roundId: r.roundId, seconds: published.seconds, score: r.score, combo: r.combo,
      multiplier: r.combo > 0 ? multiplierFor(r.combo) : 1, bestCombo: r.bestCombo, hits: r.hits, misses: r.misses,
      highScore: hs, tierName: tierAt(r.elapsed).name, targets: r.targets.map((t) => ({ ...t })), reaction: r.reaction, ...extra,
    });
  };

  const handleEvents = (events: GameEvent[]) => {
    if (!events.length) return;
    let fx = get().fx;
    for (const e of events) {
      if (e.type === 'pop') audio.play('pop');
      else if (e.type === 'hit') {
        audio.play('hit');
        if (e.visible) audio.play('cry');
        if (e.combo >= 4 && e.combo % 3 === 1) audio.play('combo');
        fx = fx.slice(); fx[e.hole] = { id: ++fxId, kind: 'hit' };
      } else if (e.type === 'miss') {
        if (e.visible) audio.play('laugh');
        if (e.cause === 'whiff') { fx = fx.slice(); fx[e.hole] = { id: ++fxId, kind: 'whiff' }; }
      } else if (e.type === 'end') { audio.stopAll('end'); audio.play('end'); }
    }
    set({ fx });
  };

  /** Move the sim to "now" (active time only) and publish if anything observable changed. */
  const sync = (now: number) => {
    const delta = Math.max(0, now - anchor);
    anchor = now;
    advance(round, round.elapsed + delta, rng);
    const events = round.events.splice(0);
    const over = round.over;
    if (over && !published.over) {
      const newHigh = round.score > bestAtStart && round.score > 0;
      publish({ phase: 'over', newHigh });
      gsap.globalTimeline.resume();
    } else if (round.version !== published.version || remainingSeconds(round.elapsed) !== published.seconds) {
      publish();
    }
    handleEvents(events);
  };

  const begin = () => {
    roundCounter += 1;
    reactionCounter = Math.max(reactionCounter, round.reactionCounter);
    round = createRound(roundCounter, reactionCounter);
    bestAtStart = get().highScore;
    anchor = performance.now();
    gsap.globalTimeline.resume();
    audio.stopAll();
    audio.play('start');
    published = { version: -1, seconds: -1, over: false };
    publish({ phase: 'running', newHigh: false, fx: Array(9).fill(null) });
  };

  return {
    ...view(),
    assetsReady() { if (get().phase === 'loading' || get().phase === 'error') set({ phase: 'ready', error: null }); },
    assetsFailed(message) { set({ phase: 'error', error: message }); },
    start() { audio.unlock(); if (get().phase === 'ready') begin(); },
    restart() {
      audio.unlock();
      const p = get().phase;
      if (p === 'running' || p === 'paused' || p === 'over') begin();
    },
    pause() {
      if (get().phase !== 'running') return;
      sync(performance.now());
      if (get().phase !== 'running') return;
      gsap.globalTimeline.pause();
      set({ phase: 'paused' });
    },
    togglePause() {
      audio.unlock();
      const p = get().phase;
      if (p === 'running') get().pause();
      else if (p === 'paused') { anchor = performance.now(); gsap.globalTimeline.resume(); set({ phase: 'running' }); }
    },
    toggleMute() {
      audio.unlock();
      const muted = !get().muted;
      audio.setMuted(muted);
      saveMuted(muted);
      set({ muted });
    },
    tick(now) { if (get().phase === 'running') sync(now); },
    hole(index) {
      if (get().phase !== 'running') return;
      audio.unlock();
      const now = performance.now();
      const delta = Math.max(0, now - anchor);
      anchor = now;
      attempt(round, index, round.elapsed + delta, rng);
      const events = round.events.splice(0);
      if (round.over && !published.over) {
        publish({ phase: 'over', newHigh: round.score > bestAtStart && round.score > 0 });
        gsap.globalTimeline.resume();
      } else publish();
      handleEvents(events);
    },
  };
});

export const DURATION_SECONDS = DURATION_MS / 1000;
