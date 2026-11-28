// Every sound in the game, synthesised with WebAudio: no sound files. The context starts on the
// first key or click (browsers require a gesture), and M mutes everything.

let ctx = null;
let master = null;
let musicGain = null;
let muted = false;
let musicTimer = 0;
let musicStep = 0;
let nextNoteTime = 0;

function ensure() {
  if (ctx) return ctx.state === 'suspended' ? (ctx.resume(), ctx) : ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.22;
  musicGain.connect(master);
  return ctx;
}

/** One enveloped oscillator note. */
function tone(freq, duration, { type = 'square', volume = 0.3, slideTo = null, delay = 0, out = null } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(out ?? master);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** A burst of filtered noise: thuds, whooshes and sizzles. */
function noise(duration, { volume = 0.3, freq = 800, q = 1, delay = 0 } = {}) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  unlock: () => ensure(),
  jump: () => tone(380, 0.16, { slideTo: 760, volume: 0.18 }),
  doubleJump: () => tone(520, 0.14, { slideTo: 1040, volume: 0.16, type: 'triangle' }),
  land: () => noise(0.06, { volume: 0.12, freq: 300 }),
  corn: (combo) => tone(880 + Math.min(combo, 20) * 30, 0.09, { type: 'triangle', volume: 0.2 }),
  golden: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.14, { type: 'triangle', volume: 0.2, delay: i * 0.06 })),
  feather: () => tone(600, 0.35, { type: 'sine', slideTo: 1200, volume: 0.22 }),
  shieldPop: () => { noise(0.2, { volume: 0.3, freq: 2400, q: 0.6 }); tone(900, 0.2, { slideTo: 300, volume: 0.15 }); },
  hit: () => { noise(0.25, { volume: 0.5, freq: 260 }); tone(220, 0.3, { type: 'sawtooth', slideTo: 70, volume: 0.25 }); },
  gobble: () => [0, 0.07, 0.14, 0.21].forEach((d, i) => tone(i % 2 ? 300 : 360, 0.06, { type: 'sawtooth', volume: 0.12, delay: d, slideTo: 240 })),
  nearMiss: () => tone(1500, 0.06, { type: 'sine', volume: 0.12 }),
  whoosh: () => noise(0.3, { volume: 0.18, freq: 1800, q: 0.4 }),
  sizzle: () => noise(0.4, { volume: 0.1, freq: 4000, q: 0.3 }),
  warn: () => { tone(740, 0.12, { type: 'square', volume: 0.14 }); tone(740, 0.12, { type: 'square', volume: 0.14, delay: 0.18 }); },
  heartbeat: () => { tone(70, 0.12, { type: 'sine', volume: 0.35 }); tone(60, 0.12, { type: 'sine', volume: 0.3, delay: 0.16 }); },
  stage: () => [523, 659, 784].forEach((f, i) => tone(f, 0.2, { type: 'triangle', volume: 0.18, delay: i * 0.09 })),
  caught: () => [392, 370, 349, 262].forEach((f, i) => tone(f, i === 3 ? 0.8 : 0.3, { type: 'sawtooth', volume: 0.18, delay: i * 0.32, slideTo: i === 3 ? 200 : null })),
  escaped: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'square', volume: 0.14, delay: i * 0.12 })),
  click: () => tone(660, 0.05, { type: 'square', volume: 0.12 }),
};

// A short banjo-ish loop in G major: bass on the beat, plucked melody between.
const BASS = [98, 98, 147, 147, 131, 131, 147, 123];
const MELODY = [392, 0, 494, 587, 0, 494, 440, 0, 392, 440, 494, 0, 587, 659, 587, 0];

/** Schedule music notes ahead of time; call every frame while a run plays. */
export function updateMusic(playing, intensity) {
  if (!ctx || muted || !playing) {
    nextNoteTime = 0;
    return;
  }
  const beat = 0.16 - Math.min(intensity, 1) * 0.04;
  if (nextNoteTime < ctx.currentTime) nextNoteTime = ctx.currentTime + 0.05;
  while (nextNoteTime < ctx.currentTime + 0.25) {
    const delay = nextNoteTime - ctx.currentTime;
    if (musicStep % 2 === 0) tone(BASS[(musicStep / 2) % BASS.length], beat * 1.8, { type: 'triangle', volume: 0.5, delay, out: musicGain });
    const note = MELODY[musicStep % MELODY.length];
    if (note) tone(note, beat * 0.9, { type: 'square', volume: 0.16, delay, out: musicGain });
    musicStep += 1;
    nextNoteTime += beat;
  }
  musicTimer += 1;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

export const isMuted = () => muted;
