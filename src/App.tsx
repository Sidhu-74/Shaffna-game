import { useEffect, useLayoutEffect, useState } from 'react';
import { useGame } from './game/store';
import { loadPortraits } from './lib/assetUrls';
import { Cabinet, CAB_W, CAB_H } from './components/Cabinet';
import { AccessibleInputLayer } from './components/AccessibleInputLayer';
import { useGameLoop } from './game/useGameLoop';

function useFitScale() {
  const calc = () => Math.max(0.5, Math.min((window.innerWidth - 12) / CAB_W, (window.innerHeight - 12) / CAB_H, 1.2));
  const [s, setS] = useState(calc);
  useLayoutEffect(() => {
    const on = () => setS(calc());
    window.addEventListener('resize', on);
    window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return s;
}

export function App() {
  const scale = useFitScale();
  const assetsReady = useGame((g) => g.assetsReady);
  const assetsFailed = useGame((g) => g.assetsFailed);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    loadPortraits().then(() => live && assetsReady(), (e: Error) => live && assetsFailed(e.message));
    return () => { live = false; };
  }, [attempt, assetsReady, assetsFailed]);

  useGameLoop();

  return (
    <main className="scene">
      <AccessibleInputLayer />
      <div className="fit" style={{ width: CAB_W * scale, height: CAB_H * scale }}>
        <Cabinet scale={scale} onRetry={() => setAttempt((n) => n + 1)} />
      </div>
    </main>
  );
}
