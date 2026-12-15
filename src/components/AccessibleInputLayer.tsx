import { useEffect } from 'react';
import { useGame, DURATION_SECONDS } from '../game/store';
import { hitRate } from '../game/rules';

const KEYS: Record<string, number> = {
  Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8,
  Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad7: 6, Numpad8: 7, Numpad9: 8,
};

/** Global keyboard shortcuts (1-9, Space, Esc) + a calm polite live region. */
export function AccessibleInputLayer() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const g = useGame.getState();
      const hole = KEYS[e.code];
      if (hole !== undefined) { if (g.phase === 'running') { e.preventDefault(); g.hole(hole); } return; }
      if (e.code === 'Escape' && g.phase === 'running') { e.preventDefault(); g.pause(); return; }
      if (e.code === 'Space' && el && (el === document.body || el.tagName === 'MAIN')) {
        e.preventDefault();
        if (g.phase === 'ready') g.start();
        else g.togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const phase = useGame((g) => g.phase);
  const seconds = useGame((g) => g.seconds);
  const score = useGame((g) => g.score);
  const hits = useGame((g) => g.hits);
  const misses = useGame((g) => g.misses);
  const best = useGame((g) => g.bestCombo);
  const high = useGame((g) => g.highScore);
  let msg = '';
  if (phase === 'ready') msg = 'Ready. Press Start or Space. Keys 1 to 9 whack the holes.';
  else if (phase === 'paused') msg = 'Paused.';
  else if (phase === 'running') msg = seconds % 10 === 0 || seconds <= 3 ? `${seconds} seconds left. Score ${score}.` : `Round in progress.`;
  else if (phase === 'over') {
    const r = hitRate(hits, misses);
    msg = `Game over. Score ${score}. Best score ${high}. ${hits} hits, ${misses} misses including escapes, best combo ${best}. Hit rate ${r === null ? 'not available' : r + ' percent'}.`;
  } else if (phase === 'error') msg = 'Could not load required images.';
  return <div className="sr-only" role="status" aria-live="polite">{msg || `${DURATION_SECONDS} seconds`}</div>;
}
