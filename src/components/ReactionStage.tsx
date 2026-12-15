import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGame } from '../game/store';
import { PORTRAITS } from '../lib/assetUrls';
import { hitRate } from '../game/rules';

const TEARS = 16;
type Shown = 'normal' | 'laughing' | 'crying';
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function ReactionStage({ onRetry }: { onRetry: () => void }) {
  const reaction = useGame((g) => g.reaction);
  const roundId = useGame((g) => g.roundId);
  const phase = useGame((g) => g.phase);
  const error = useGame((g) => g.error);
  const group = useRef<HTMLDivElement>(null);
  const tears = useRef<(HTMLSpanElement | null)[]>([]);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [shown, setShown] = useState<Shown>('normal');

  const kill = () => {
    tl.current?.kill();
    tl.current = null;
    const g = group.current;
    const drops = tears.current.filter((el): el is HTMLSpanElement => el !== null);
    if (g) {
      gsap.killTweensOf(g);
      gsap.set(g, { scale: 1, scaleX: 1, scaleY: 1, x: 0, y: 0, rotation: 0, opacity: 1 });
    }
    if (drops.length) gsap.set(drops, { opacity: 0 });
  };

  // New round / unmount: drop every reaction and particle.
  useEffect(() => { kill(); setShown('normal'); return kill; }, [roundId]);

  // Game over: neutral portrait beside the in-cabinet results panel.
  useEffect(() => { if (phase === 'over') { kill(); setShown('normal'); } }, [phase]);

  useEffect(() => {
    if (reaction.id === 0 || reaction.kind === 'neutral' || reaction.roundId !== roundId) return;
    const g = group.current;
    if (!g) return;
    kill();
    const id = reaction.id;
    const kind: Shown = reaction.kind === 'crying' ? 'crying' : 'laughing';
    setShown(kind);
    const neutral = () => { if (useGame.getState().reaction.id === id) setShown('normal'); };
    const t = gsap.timeline({ onComplete: neutral });
    tl.current = t;
    gsap.set(g, { transformOrigin: '50% 75%' });

    if (reduced()) {
      t.fromTo(g, { opacity: 0.4, scale: 1 }, { opacity: 1, scale: 1.03, duration: 0.2 }).to(g, { scale: 1, duration: 0.4 }, '+=0.3');
      return;
    }

    const w = g.offsetWidth, h = g.offsetHeight, ox = g.offsetLeft, oy = g.offsetTop;
    const eyes = [{ x: ox + w * 0.39, y: oy + h * 0.42, s: -1 }, { x: ox + w * 0.65, y: oy + h * 0.42, s: 1 }];
    const drops = tears.current.filter(Boolean) as HTMLSpanElement[];
    const n = kind === 'crying' ? 12 : 10;

    if (kind === 'crying') {
      t.fromTo(g, { scaleX: 0.85, scaleY: 0.85, rotation: 0 }, { scaleX: 1.08, scaleY: 0.91, duration: 0.14, ease: 'power2.out' })
        .to(g, { scaleX: 0.97, scaleY: 1.07, duration: 0.12, ease: 'power1.inOut' })
        .to(g, { scaleX: 1, scaleY: 1, duration: 0.16, ease: 'back.out(2)' })
        .to(g, { x: 5, duration: 0.045, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0.3)
        .to(g, { x: 0, duration: 0.05 })
        .to({}, { duration: 0.2 });
    } else {
      t.fromTo(g, { scale: 0.82, rotation: 0, y: 0 }, { scale: 1.13, duration: 0.18, ease: 'back.out(2)' })
        .to(g, { rotation: 4, y: -10, scale: 1.04, duration: 0.12, ease: 'sine.inOut' })
        .to(g, { rotation: -4, y: 0, scale: 1.08, duration: 0.14, ease: 'sine.inOut' })
        .to(g, { rotation: 3, y: -6, scale: 1.02, duration: 0.14, ease: 'sine.inOut' })
        .to(g, { rotation: 0, y: 0, scale: 1, duration: 0.18, ease: 'elastic.out(1,0.6)' })
        .to({}, { duration: 0.12 });
    }
    drops.slice(0, n).forEach((d, i) => {
      const eye = eyes[i % 2]!;
      const dir = eye.s;
      const spread = 20 + (i % 4) * 14;
      if (kind === 'crying') {
        t.fromTo(d, { x: eye.x, y: eye.y, opacity: 1, scale: 0.6 }, { x: eye.x + dir * (spread * 0.5), y: eye.y + 90 + (i % 3) * 20, opacity: 0, scale: 1.2, duration: 0.7, ease: 'power1.in' }, 0.12 + i * 0.045);
      } else {
        t.fromTo(d, { x: eye.x, y: eye.y, opacity: 1, scale: 0.6 }, { x: eye.x + dir * (spread + 30), y: eye.y + 70 + (i % 3) * 14, opacity: 0, scale: 1, duration: 0.6, ease: 'power2.in' }, 0.1 + i * 0.04);
      }
    });
  }, [reaction.id, reaction.kind, reaction.roundId, roundId]);

  return (
    <section className="stage" aria-label="Reaction stage">
      <div className="stage-inner">
        <div className="group" ref={group}>
          {(['normal', 'laughing', 'crying'] as const).map((k) => (
            <img key={k} className={`portrait${shown === k ? ' on' : ''}`} src={PORTRAITS[k]} alt={shown === k ? `Person, ${k === 'normal' ? 'neutral' : k} expression` : ''} aria-hidden={shown !== k} draggable={false} />
          ))}
        </div>
        {Array.from({ length: TEARS }, (_, i) => <span key={i} className="tear" ref={(el) => { tears.current[i] = el; }} />)}
        {phase === 'loading' && <div className="overlay"><p>LOADING…</p></div>}
        {phase === 'error' && <div className="overlay" role="alert"><p>{error}</p><button className="btn btn-main" onClick={onRetry}>RETRY</button></div>}
        {phase === 'paused' && <div className="overlay"><p>PAUSED</p></div>}
        {phase === 'over' && <GameOverPanel />}
      </div>
    </section>
  );
}

function GameOverPanel() {
  const { score, highScore, hits, misses, bestCombo, newHigh } = useGame();
  const rate = hitRate(hits, misses);
  return (
    <div className="overlay over" role="group" aria-label="Round results">
      <h2>TIME'S UP!</h2>
      {newHigh && <p className="newbest">NEW BEST SCORE!</p>}
      <dl>
        <div><dt>Score</dt><dd>{score}</dd></div>
        <div><dt>Best</dt><dd>{highScore}</dd></div>
        <div><dt>Hits</dt><dd>{hits}</dd></div>
        <div><dt>Misses (incl. escapes)</dt><dd>{misses}</dd></div>
        <div><dt>Best combo</dt><dd>{bestCombo}</dd></div>
        <div><dt>Hit rate</dt><dd>{rate === null ? '—' : `${rate}%`}</dd></div>
      </dl>
    </div>
  );
}
