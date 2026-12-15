import normal from '../../assets/characters/person-normal.png';
import laughing from '../../assets/characters/person-laughing.png';
import crying from '../../assets/characters/person-crying.png';
import start from '../../assets/audio/start.wav';
import pop from '../../assets/audio/pop.wav';
import hit from '../../assets/audio/hit.wav';
import miss from '../../assets/audio/miss.wav';
import combo from '../../assets/audio/combo.wav';
import laugh from '../../assets/audio/laugh.wav';
import cry from '../../assets/audio/cry.wav';
import end from '../../assets/audio/end.wav';

export const PORTRAITS = { normal, laughing, crying } as const;
export const SOUNDS = { start, pop, hit, miss, combo, end, laugh, cry } as const;

/** Preload + decode every portrait; rejects with the specific missing file. */
export function loadPortraits(): Promise<void> {
  return Promise.all(
    Object.entries(PORTRAITS).map(async ([name, url]) => {
      const img = new Image();
      img.src = url;
      try { await img.decode(); } catch { throw new Error(`Could not load the "${name}" portrait (${url}).`); }
    }),
  ).then(() => undefined);
}
