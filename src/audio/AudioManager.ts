import { Howl, Howler } from 'howler';
import { SOUNDS } from '../lib/assetUrls';

type Cue = keyof typeof SOUNDS;
const VOLUME: Record<Cue, number> = { start: 0.5, pop: 0.3, hit: 0.6, miss: 0.45, combo: 0.4, end: 0.5, laugh: 0.6, cry: 0.6 };
const THROTTLE_MS: Partial<Record<Cue, number>> = { pop: 60, hit: 70, miss: 70, combo: 120, laugh: 150, cry: 150 };

/** Local cues via Howler. Initialises only after a user gesture; any failure leaves the game silent. */
class AudioManager {
  private howls: Partial<Record<Cue, Howl>> = {};
  private ready = false;
  private muted = false;
  private last: Partial<Record<Cue, number>> = {};

  unlock() {
    if (this.ready) return;
    this.ready = true;
    try {
      for (const cue of Object.keys(SOUNDS) as Cue[]) {
        this.howls[cue] = new Howl({ src: [SOUNDS[cue]], volume: VOLUME[cue], preload: true, onloaderror: () => { delete this.howls[cue]; } });
      }
      Howler.mute(this.muted);
    } catch { this.howls = {}; }
  }

  setMuted(m: boolean) {
    this.muted = m;
    try { Howler.mute(m); if (m) Howler.stop(); } catch { /* ignore */ }
  }

  play(cue: Cue) {
    if (this.muted || !this.ready) return;
    const now = performance.now();
    if (now - (this.last[cue] ?? -Infinity) < (THROTTLE_MS[cue] ?? 0)) return;
    this.last[cue] = now;
    try { this.howls[cue]?.play(); } catch { /* silent fallback */ }
  }

  stopAll(except?: Cue) {
    try { for (const [k, h] of Object.entries(this.howls)) if (k !== except) h?.stop(); } catch { /* ignore */ }
  }
}

export const audio = new AudioManager();
