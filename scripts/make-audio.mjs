// Generates the original local sound cues (16-bit mono WAV) into assets/audio.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio');
mkdirSync(out, { recursive: true });

const tri = (p) => 2 * Math.abs(2 * (p - Math.floor(p + 0.5))) - 1;
function render(ms, fn) {
  const n = Math.floor((RATE * ms) / 1000);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = fn(i / RATE, i / n);
  return s;
}
const env = (x, a = 0.02) => Math.min(1, x / a) * Math.pow(1 - x, 1.5);
function note(ms, f0, f1, vol, shape = Math.sin, vib = 0) {
  let phase = 0;
  return render(ms, (t, x) => {
    const f = (f0 + (f1 - f0) * x) * (1 + vib * Math.sin(t * 40));
    phase += f / RATE;
    return shape(shape === Math.sin ? phase * 2 * Math.PI : phase) * env(x) * vol;
  });
}
const cat = (...a) => {
  const r = new Float32Array(a.reduce((n, x) => n + x.length, 0));
  let o = 0;
  for (const x of a) { r.set(x, o); o += x.length; }
  return r;
};
function wav(name, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2));
  writeFileSync(join(out, name + '.wav'), buf);
}
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

wav('start', cat(note(110, 523, 523, 0.3, tri), note(110, 659, 659, 0.3, tri), note(110, 784, 784, 0.3, tri), note(220, 1046, 1046, 0.3, tri)));
wav('pop', note(110, 300, 620, 0.35));
wav('hit', render(190, (t, x) => (Math.sin(2 * Math.PI * (240 - 130 * x) * t) * 0.6 + noise() * 0.25 * (1 - x)) * env(x, 0.01) * 0.6));
wav('miss', note(380, 420, 260, 0.3, tri, 0.05));
wav('combo', cat(note(70, 880, 880, 0.25), note(120, 1320, 1320, 0.25)));
wav('end', cat(note(160, 784, 784, 0.3, tri), note(160, 659, 659, 0.3, tri), note(160, 523, 523, 0.3, tri), note(320, 392, 392, 0.3, tri)));
// Cartoon laugh: four falling "ha" bursts built from a few harmonics (synthesized, not a voice recording).
const harm = (f, t) => Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(4 * Math.PI * f * t) + 0.3 * Math.sin(6 * Math.PI * f * t);
const ha = (f0) => { let ph = 0; return render(150, (t, x) => { ph += (f0 * (1 - 0.15 * x)) / RATE; return harm(ph, 1) * Math.sin(Math.PI * Math.pow(x, 0.6)) * 0.22 + noise() * 0.03 * (1 - x); }); };
const gap = (ms) => new Float32Array(Math.floor((RATE * ms) / 1000));
wav('laugh', cat(ha(360), gap(40), ha(330), gap(40), ha(345), gap(40), ha(300)));
// Cartoon cry: two wavering wails with vibrato and a falling pitch.
const wail = (ms, f0, f1) => { let ph = 0; return render(ms, (t, x) => { const f = (f0 + (f1 - f0) * x) * (1 + 0.04 * Math.sin(t * 2 * Math.PI * 6)); ph += f / RATE; return harm(ph, 1) * Math.sin(Math.PI * Math.pow(x, 0.5)) * 0.2; }); };
wav('cry', cat(wail(480, 520, 400), gap(60), wail(560, 560, 330)));
console.log('Audio written to', out);
