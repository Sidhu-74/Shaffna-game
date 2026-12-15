import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGame, type Fx } from '../game/store';
import { PORTRAITS } from '../lib/assetUrls';
import { RETRACT_MS, RISE_MS } from '../game/constants';
import type { Target } from '../game/rules';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function Playfield() {
  const targets = useGame((g) => g.targets);
  const fx = useGame((g) => g.fx);
  const phase = useGame((g) => g.phase);
  const live = phase === 'running';
  return (
    <section className="deck" aria-label="Playing deck, nine holes">
      <div className="grid">
        {Array.from({ length: 9 }, (_, i) => (
          <Hole key={i} index={i} target={targets.find((t) => t.hole === i) ?? null} fx={fx[i] ?? null} live={live} />
        ))}
      </div>
    </section>
  );
}

const Hole = memo(function Hole({ index, target, fx, live }: { index: number; target: Target | null; fx: Fx | null; live: boolean }) {
  const hit = (e: React.PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    useGame.getState().hole(index);
  };
  const key = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); useGame.getState().hole(index); }
  };
  const row = Math.floor(index / 3) + 1, col = (index % 3) + 1;
  return (
    <div className="hole" style={{ zIndex: row }}>
      <div className="hole-back" />
      <div className="clip">{target && <Character key={target.id} target={target} />}</div>
      <div className="hole-lip" />
      {fx && <div key={fx.id} className={`burst ${fx.kind}`} aria-hidden="true"><i /><i /><i /><i /><i /></div>}
      <button
        className="hit" disabled={!live} tabIndex={live ? 0 : -1}
        aria-label={`Hole ${index + 1}, row ${row}, column ${col}${target?.status === 'exposed' ? ', target up' : ''}`}
        onPointerDown={hit} onKeyDown={key} onClick={(e) => e.preventDefault()}
      >
        <span aria-hidden="true">{index + 1}</span>
      </button>
    </div>
  );
});

/** Render-only motion: GSAP never decides scoring; it mirrors the logical status. */
function Character({ target }: { target: Target }) {
  const mover = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const status = target.status;
  const down = status === 'retracting' || status === 'cooldown';

  useLayoutEffect(() => {
    gsap.set(mover.current, { yPercent: 105 });
    return () => { gsap.killTweensOf(mover.current); gsap.killTweensOf(head.current); };
  }, []);

  useEffect(() => {
    const m = mover.current, h = head.current;
    if (!m || !h) return;
    if (status === 'rising') {
      gsap.to(m, { yPercent: 0, duration: RISE_MS / 1000, ease: 'power2.out' });
    } else if (status === 'exposed') {
      gsap.to(m, { yPercent: 0, duration: 0.05, overwrite: true });
      if (!reduced()) {
        gsap.fromTo(h, { rotation: -1.5, y: 0 }, { rotation: 1.5, y: -3, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
    } else if (down) {
      gsap.killTweensOf(h);
      gsap.to(h, { rotation: 0, y: 0, duration: 0.05 });
      gsap.to(m, { yPercent: 108, duration: RETRACT_MS / 1000, ease: 'power2.in', overwrite: 'auto' });
    }
  }, [status, down]);

  return (
    <div className={`mover ${target.kind}`} ref={mover}>
      <div className="char" ref={head}>
        <div className="body">
          {target.kind === 'mole' ? <><i className="paw l" /><i className="paw r" /></> : <><i className="wing l" /><i className="wing r" /><i className="beak" /></>}
        </div>
        <img className="face" src={PORTRAITS.normal} alt="" draggable={false} width={80} height={102} />
      </div>
    </div>
  );
}
