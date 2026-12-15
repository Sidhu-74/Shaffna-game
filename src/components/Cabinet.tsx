import { useGame } from '../game/store';
import { ReactionStage } from './ReactionStage';
import { Playfield } from './Playfield';

export const CAB_W = 560;
export const CAB_H = 940;

const pad = (n: number, w: number) => String(n).padStart(w, '0');

export function Cabinet({ scale, onRetry }: { scale: number; onRetry: () => void }) {
  return (
    <div className="cabinet" style={{ transform: `scale(${scale})`, width: CAB_W, height: CAB_H }}>
      <header className="marquee">
        <h1 className="title" aria-label="Whack That Person!">
          <span className="mallet" aria-hidden="true" />
          <span>WHACK</span> <span>THAT</span> <span>PERSON!</span>
        </h1>
      </header>
      <ReactionStage onRetry={onRetry} />
      <Hud />
      <Playfield />
      <Base />
    </div>
  );
}

function Hud() {
  const score = useGame((g) => g.score);
  const seconds = useGame((g) => g.seconds);
  const combo = useGame((g) => g.combo);
  const mult = useGame((g) => g.multiplier);
  const high = useGame((g) => g.highScore);
  return (
    <section className="hud" aria-label="Scoreboard">
      <div className="led"><span className="led-label">SCORE</span><output className="led-num" aria-label={`Score ${score}`}>{pad(score, 5)}</output></div>
      <div className="led"><span className="led-label">TIME</span><output className="led-num" aria-label={`${seconds} seconds left`}>{pad(seconds, 2)}</output></div>
      <div className="led"><span className="led-label">COMBO</span>
        <output key={combo} className={`led-num combo${combo > 0 ? ' pulse' : ''}`} aria-label={`Combo ${combo}, multiplier ${mult}`}>×{mult}<small>{combo}</small></output></div>
      <div className="led"><span className="led-label">BEST</span><output className="led-num dim" aria-label={`Best score ${high}`}>{pad(high, 5)}</output></div>
    </section>
  );
}

function Base() {
  const phase = useGame((g) => g.phase);
  const muted = useGame((g) => g.muted);
  const { start, togglePause, restart, toggleMute } = useGame.getState();
  const canPlay = phase === 'ready';
  const inRound = phase === 'running' || phase === 'paused';
  return (
    <footer className="base">
      <div className="coin" aria-hidden="true"><i /></div>
      <div className="controls" role="group" aria-label="Game controls">
        {phase === 'over' ? (
          <button className="btn btn-main" onClick={restart}>PLAY AGAIN</button>
        ) : inRound ? (
          <button className="btn btn-main" onClick={togglePause} aria-pressed={phase === 'paused'}>{phase === 'paused' ? 'RESUME' : 'PAUSE'}</button>
        ) : (
          <button className="btn btn-main" onClick={start} disabled={!canPlay}>{phase === 'loading' ? 'LOADING…' : 'START GAME'}</button>
        )}
        <button className="btn" onClick={restart} disabled={!inRound}>RESTART</button>
        <button className="btn" onClick={toggleMute} aria-pressed={muted} aria-label={muted ? 'Sound off, press to unmute' : 'Sound on, press to mute'}>{muted ? 'SOUND OFF' : 'SOUND ON'}</button>
      </div>
    </footer>
  );
}
