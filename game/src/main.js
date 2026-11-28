// Boot and game loop: sizes the canvas, runs the fixed-step simulation, switches between the
// title, the run, pause and the two endings, and hands each frame to the renderer.
// ?shot=play|title|stage|caught|escaped&seed=N freezes a staged frame for screenshots.
import { STEP, VIEW } from './config.js';
import { sfx, toggleMute, isMuted, updateMusic } from './audio.js';
import { applyEvents } from './feedback.js';
import { createInput } from './input.js';
import { createParticles, stepParticles } from './particles.js';
import { drawRun } from './render.js';
import { loadRecord, saveRun } from './storage.js';
import { drawCaught, drawEscaped, drawPause, drawTitle, hitButton } from './ui/screens.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const g = canvas.getContext('2d');

function fit() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
}
window.addEventListener('resize', fit);
fit();

const input = createInput(canvas);
const app = {
  mode: 'title', // title | play | paused | over
  world: createWorld(1),
  fx: createParticles(),
  view: { shake: 0, flash: 0, banner: null, time: 0, muted: false },
  record: loadRecord(),
  isBest: false,
  buttons: [],
  seed: Date.now() % 100000,
};

function announce(text) {
  status.textContent = text;
}

function startRun() {
  sfx.unlock();
  sfx.click();
  app.seed += 1;
  app.world = createWorld(app.seed);
  app.fx = createParticles();
  app.view.banner = { text: 'STAGE 1: THE FARMYARD', sub: 'Farmer Bramblecott wants a roast. RUN!', age: 0 };
  app.mode = 'play';
  announce('Run started. Jump with up, W, space or left click; duck with down, S or right click.');
}

function finishRun() {
  const w = app.world;
  const saved = saveRun(app.record, { score: w.score, metres: w.metres, escaped: w.phase === 'escaped' });
  app.record = saved.record;
  app.isBest = saved.isBest;
  app.mode = 'over';
  announce(w.phase === 'escaped' ? `Tom escaped! Score ${w.score}.` : `Caught for dinner at ${Math.floor(w.metres)} metres. Score ${w.score}.`);
}

function handleButtons(id) {
  if (!id) return false;
  sfx.unlock();
  if (id === 'start' || id === 'restart') startRun();
  else if (id === 'resume') app.mode = 'play';
  else if (id === 'title') {
    sfx.click();
    app.mode = 'title';
  }
  return true;
}

function update(dt) {
  if (dt <= 0) return; // no whole step yet: keep this frame's presses for the next
  const pressed = input.state.pressed;
  if (pressed.mute) app.view.muted = toggleMute();
  const clicked = pressed.click ? hitButton(app.buttons, pressed.click) : null;

  if (app.mode === 'title' || app.mode === 'over') {
    if (!handleButtons(clicked) && pressed.confirm) startRun();
  } else if (app.mode === 'paused') {
    if (!handleButtons(clicked) && (pressed.pause || pressed.confirm)) app.mode = 'play';
  } else if (app.mode === 'play') {
    if (pressed.pause && app.world.phase === 'run') {
      app.mode = 'paused';
    } else {
      sfx.unlock();
      let jump = pressed.jump;
      for (let elapsed = 0; elapsed < dt - 1e-9; elapsed += STEP) {
        stepWorld(app.world, STEP, { jumpPressed: jump, jumpHeld: input.state.jumpHeld, duckHeld: input.state.duckHeld });
        jump = false;
        applyEvents(app.world, app.fx, app.view);
      }
      stepParticles(app.fx, dt, app.world.phase === 'run' ? app.world.speed * dt : 0);
      const w = app.world;
      if (w.phase !== 'run' && w.phaseTime > (w.phase === 'caught' ? 1.2 : 0.9)) finishRun();
    }
  }
  input.consume();
  updateMusic(app.mode === 'play', app.world.metres / 2000);
  app.view.shake = Math.max(0, app.view.shake - dt * 2.5);
  app.view.flash = Math.max(0, app.view.flash - dt * 4);
  if (app.view.banner) app.view.banner.age += dt;
}

function draw() {
  const ctx = { time: app.view.time, pointer: input.state.pointer, record: app.record, world: app.world, isBest: app.isBest };
  app.view.muted = isMuted();
  if (app.mode === 'title') app.buttons = drawTitle(g, ctx);
  else if (app.mode === 'over') app.buttons = app.world.phase === 'escaped' ? drawEscaped(g, ctx) : drawCaught(g, ctx);
  else {
    drawRun(g, app.world, app.fx, app.view);
    app.buttons = app.mode === 'paused' ? drawPause(g, ctx) : [];
  }
}

let last = performance.now();
let carry = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  app.view.time += dt;
  // whole simulation steps only; the remainder carries to the next frame
  carry += dt;
  const steps = Math.floor(carry / STEP);
  carry -= steps * STEP;
  update(steps * STEP);
  draw();
  requestAnimationFrame(frame);
}

// Read-only peek for automated play-tests.
window.supperSprint = { get mode() { return app.mode; }, get world() { return app.world; } };

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  import('./shots.js').then(({ stageShot }) => {
    const seed = Number(new URLSearchParams(window.location.search).get('seed')) || 1;
    stageShot(shot, seed, app);
    draw();
    document.body.dataset.shot = 'ready';
  });
} else {
  requestAnimationFrame(frame);
}
