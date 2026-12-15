import { useEffect } from 'react';
import { useGame } from './store';

/** One RAF loop while RUNNING; dormant otherwise. Hidden tab / blur auto-pauses with deliberate resume. */
export function useGameLoop() {
  const phase = useGame((g) => g.phase);
  useEffect(() => {
    if (phase !== 'running') return;
    let raf = 0;
    const frame = (now: number) => {
      useGame.getState().tick(performance.now() || now);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const hide = () => { if (document.hidden) useGame.getState().pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); };
  }, []);
}
